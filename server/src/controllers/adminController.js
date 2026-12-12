import dbAsync from '../config/db.js';

export async function getAllIssues(req, res) {
  try {
    const { category, status, severity, is_duplicate } = req.query;

    let sql = `
      SELECT i.*, u.full_name as reporter_name, img.image_url
      FROM issues i
      JOIN users u ON i.user_id = u.id
      LEFT JOIN issue_images img ON i.id = img.issue_id AND img.is_primary = 1
      WHERE 1=1
    `;
    const params = [];

    if (category && category !== 'all') {
      sql += ` AND i.category = ?`;
      params.push(category);
    }
    if (status && status !== 'all') {
      sql += ` AND i.status = ?`;
      params.push(status);
    }
    if (severity && severity !== 'all') {
      sql += ` AND i.severity = ?`;
      params.push(severity);
    }
    if (is_duplicate === 'true') {
      sql += ` AND i.is_duplicate_flagged = 1`;
    }

    sql += ` ORDER BY i.priority_score DESC, i.created_at DESC`;

    const issues = await dbAsync.all(sql, params);

    const formatted = issues.map(iss => ({
      ...iss,
      priority_breakdown: iss.priority_breakdown ? JSON.parse(iss.priority_breakdown) : null
    }));

    return res.json({ issues: formatted });
  } catch (err) {
    console.error('Admin getAllIssues error:', err);
    return res.status(500).json({ error: 'Failed to fetch admin issues' });
  }
}

export async function updateIssueStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;
    const adminId = req.user.id;

    const validStatuses = ['reported', 'ai_analyzed', 'verified', 'in_progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const current = await dbAsync.get('SELECT status FROM issues WHERE id = ?', [id]);
    if (!current) {
      return res.status(404).json({ error: 'Issue not found.' });
    }

    const oldStatus = current.status;

    // Update issue table
    await dbAsync.run(
      `UPDATE issues SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, id]
    );

    // Append to status history
    await dbAsync.run(
      `INSERT INTO issue_status_history (id, issue_id, old_status, new_status, changed_by, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['his_' + Date.now(), id, oldStatus, status, adminId, remarks || `Status changed from ${oldStatus} to ${status}.`]
    );

    return res.json({
      message: `Issue status updated to ${status}`,
      oldStatus,
      newStatus: status
    });
  } catch (err) {
    console.error('Update status error:', err);
    return res.status(500).json({ error: 'Failed to update issue status.' });
  }
}

export async function getAnalyticsSummary(req, res) {
  try {
    const totalRow = await dbAsync.get('SELECT COUNT(*) as count FROM issues');
    const pendingRow = await dbAsync.get("SELECT COUNT(*) as count FROM issues WHERE status IN ('reported', 'ai_analyzed')");
    const highCritRow = await dbAsync.get("SELECT COUNT(*) as count FROM issues WHERE severity IN ('high', 'critical')");
    const resolvedRow = await dbAsync.get("SELECT COUNT(*) as count FROM issues WHERE status = 'resolved'");

    const categoryDistribution = await dbAsync.all(`
      SELECT category, COUNT(*) as count
      FROM issues
      GROUP BY category
    `);

    const statusDistribution = await dbAsync.all(`
      SELECT status, COUNT(*) as count
      FROM issues
      GROUP BY status
    `);

    return res.json({
      stats: {
        total_issues: totalRow.count,
        pending_count: pendingRow.count,
        high_critical_count: highCritRow.count,
        resolved_count: resolvedRow.count
      },
      category_counts: categoryDistribution,
      status_counts: statusDistribution
    });
  } catch (err) {
    console.error('Analytics summary error:', err);
    return res.status(500).json({ error: 'Failed to fetch analytics summary' });
  }
}
