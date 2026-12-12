import dbAsync from '../config/db.js';
import { analyzeIssueImageAndText } from '../services/aiService.js';
import { detectDuplicateIssues } from '../services/duplicateEngine.js';
import { calculatePriorityScore } from '../services/priorityEngine.js';

export async function createIssue(req, res) {
  try {
    const { title, description, category, latitude, longitude, address_text, image_url_override } = req.body;
    const userId = req.user.id;

    if (!title || !description || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Title, description, latitude, and longitude are required.' });
    }

    const latNum = parseFloat(latitude);
    const lonNum = parseFloat(longitude);

    let imageUrl = '/uploads/demo-pothole.jpg';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (image_url_override) {
      imageUrl = image_url_override;
    } else {
      // Default demo image
      imageUrl = 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80';
    }

    // 1. Run AI Vision / Text analysis with Fallback Safeguard
    console.log('Running AI analysis pipeline...');
    const aiResult = await analyzeIssueImageAndText(imageUrl, `${title}. ${description}`, category);

    // 2. Run Geographic & Textual Duplicate Detection (150m)
    console.log('Running 150m duplicate detection engine...');
    const dupResult = await detectDuplicateIssues(latNum, lonNum, aiResult.category || category || 'other', description);

    // 3. Compute Deterministic Priority Score (4 factors)
    console.log('Calculating transparent priority score...');
    const priorityResult = calculatePriorityScore({
      severity: aiResult.severity,
      duplicateCount: dupResult.match_count,
      addressText: address_text || title,
      createdAt: new Date()
    });

    const issueId = 'iss_' + Date.now();
    const initialStatus = aiResult.status === 'success' ? 'ai_analyzed' : 'reported';

    // Save main issue record
    await dbAsync.run(
      `INSERT INTO issues (
        id, user_id, title, description, category, latitude, longitude, address_text,
        status, severity, priority_score, priority_breakdown, is_duplicate_flagged
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        issueId,
        userId,
        title,
        description,
        aiResult.category || category || 'other',
        latNum,
        lonNum,
        address_text || 'Near Local Road',
        initialStatus,
        aiResult.severity,
        priorityResult.final_score,
        JSON.stringify(priorityResult.breakdown),
        dupResult.is_duplicate ? 1 : 0
      ]
    );

    // Save image
    await dbAsync.run(
      `INSERT INTO issue_images (id, issue_id, image_url, is_primary) VALUES (?, ?, ?, 1)`,
      ['img_' + Date.now(), issueId, imageUrl]
    );

    // Save AI Analysis
    await dbAsync.run(
      `INSERT INTO issue_analysis (
        id, issue_id, analysis_status, ai_category, ai_severity, confidence, ai_explanation, detected_indicators
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'anl_' + Date.now(),
        issueId,
        aiResult.status,
        aiResult.category,
        aiResult.severity,
        aiResult.confidence,
        aiResult.explanation,
        JSON.stringify(aiResult.indicators)
      ]
    );

    // Save Status History
    await dbAsync.run(
      `INSERT INTO issue_status_history (id, issue_id, old_status, new_status, changed_by, remarks) VALUES (?, ?, ?, ?, ?, ?)`,
      ['his_' + Date.now(), issueId, null, initialStatus, userId, 'Issue reported by citizen. Automated AI analysis complete.']
    );

    // Return complete payload for immediate UI feedback
    return res.status(201).json({
      message: 'Issue submitted successfully',
      issue: {
        id: issueId,
        title,
        description,
        category: aiResult.category,
        latitude: latNum,
        longitude: lonNum,
        address_text: address_text || 'Near Local Road',
        status: initialStatus,
        severity: aiResult.severity,
        priority_score: priorityResult.final_score,
        priority_breakdown: priorityResult.breakdown,
        is_duplicate_flagged: dupResult.is_duplicate,
        image_url: imageUrl,
        ai_analysis: aiResult,
        duplicate_detection: dupResult,
        created_at: new Date().toISOString()
      }
    });
  } catch (err) {
    console.error('Create issue error:', err);
    return res.status(500).json({ error: 'Failed to submit issue. Please try again.' });
  }
}

export async function getPublicIssues(req, res) {
  try {
    const issues = await dbAsync.all(`
      SELECT i.*, img.image_url, a.ai_explanation, a.confidence
      FROM issues i
      LEFT JOIN issue_images img ON i.id = img.issue_id AND img.is_primary = 1
      LEFT JOIN issue_analysis a ON i.id = a.issue_id
      ORDER BY i.priority_score DESC, i.created_at DESC
    `);

    const formatted = issues.map(iss => ({
      ...iss,
      priority_breakdown: iss.priority_breakdown ? JSON.parse(iss.priority_breakdown) : null
    }));

    return res.json({ issues: formatted });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch public issues' });
  }
}

export async function getMyReports(req, res) {
  try {
    const userId = req.user.id;
    const issues = await dbAsync.all(
      `SELECT i.*, img.image_url
       FROM issues i
       LEFT JOIN issue_images img ON i.id = img.issue_id AND img.is_primary = 1
       WHERE i.user_id = ?
       ORDER BY i.created_at DESC`,
      [userId]
    );

    return res.json({ issues });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch your reports' });
  }
}

export async function getIssueById(req, res) {
  try {
    const { id } = req.params;

    const issue = await dbAsync.get(
      `SELECT i.*, u.full_name as reporter_name, u.email as reporter_email
       FROM issues i
       JOIN users u ON i.user_id = u.id
       WHERE i.id = ?`,
      [id]
    );

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const images = await dbAsync.all('SELECT * FROM issue_images WHERE issue_id = ?', [id]);
    const aiAnalysis = await dbAsync.get('SELECT * FROM issue_analysis WHERE issue_id = ?', [id]);
    const history = await dbAsync.all(
      `SELECT h.*, u.full_name as actor_name, u.role as actor_role
       FROM issue_status_history h
       JOIN users u ON h.changed_by = u.id
       WHERE h.issue_id = ?
       ORDER BY h.created_at ASC`,
      [id]
    );

    // Run duplicate engine on the fly for complete detail view
    const dupCheck = await detectDuplicateIssues(issue.latitude, issue.longitude, issue.category, issue.description, issue.id);

    return res.json({
      issue: {
        ...issue,
        priority_breakdown: issue.priority_breakdown ? JSON.parse(issue.priority_breakdown) : null,
        images,
        ai_analysis: aiAnalysis ? {
          ...aiAnalysis,
          detected_indicators: aiAnalysis.detected_indicators ? JSON.parse(aiAnalysis.detected_indicators) : []
        } : null,
        status_history: history,
        duplicate_detection: dupCheck
      }
    });
  } catch (err) {
    console.error('Get issue by id error:', err);
    return res.status(500).json({ error: 'Failed to fetch issue details' });
  }
}
