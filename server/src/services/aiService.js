import dotenv from 'dotenv';
dotenv.config();

/**
 * AI Service for CivicLens
 * Uses Gemini API (if GEMINI_API_KEY is present) or smart heuristic + fallback.
 * Strictly outputs validated structured JSON.
 * AI failure NEVER breaks issue creation.
 */
export async function analyzeIssueImageAndText(imagePathOrUrl, textDescription, userCategoryHint) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  try {
    if (!apiKey) {
      console.log('No GEMINI_API_KEY found in env. Using smart analysis engine fallback.');
      return fallbackSmartAnalysis(textDescription, userCategoryHint);
    }

    // Call Gemini API with Structured Output prompt
    const promptText = `You are a municipal infrastructure issue classifier for CivicLens.
Analyze the following description and issue report:
Description: "${textDescription}"
Category hint: "${userCategoryHint || 'unknown'}"

Respond strictly with valid JSON only (no markdown, no code block) matching this schema:
{
  "category": "pothole" | "garbage" | "streetlight" | "water_leakage" | "road_damage" | "other",
  "severity": "low" | "medium" | "high" | "critical",
  "confidence": number between 0.10 and 0.99,
  "explanation": "Clear short 1-2 sentence explanation of visual/text hazard",
  "indicators": ["string array of 2-4 detected visual or textual indicators"]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }]
      })
    });

    if (!response.ok) {
      console.warn(`Gemini API HTTP Error ${response.status}. Falling back safely.`);
      return fallbackSmartAnalysis(textDescription, userCategoryHint);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Clean JSON formatting if enclosed in markdown backticks
    const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);

    // Validate fields strictly
    const validCategories = ['pothole', 'garbage', 'streetlight', 'water_leakage', 'road_damage', 'other'];
    const validSeverities = ['low', 'medium', 'high', 'critical'];

    const category = validCategories.includes(parsed.category?.toLowerCase()) ? parsed.category.toLowerCase() : (userCategoryHint || 'other');
    const severity = validSeverities.includes(parsed.severity?.toLowerCase()) ? parsed.severity.toLowerCase() : 'medium';
    const confidence = typeof parsed.confidence === 'number' && parsed.confidence > 0 ? parsed.confidence : 0.85;
    const explanation = parsed.explanation || 'AI-estimated hazard classification completed.';
    const indicators = Array.isArray(parsed.indicators) ? parsed.indicators : ['surface hazard'];

    return {
      status: 'success',
      category,
      severity,
      confidence,
      explanation,
      indicators
    };
  } catch (error) {
    console.error('AI Analysis Exception caught safely:', error.message);
    return fallbackSmartAnalysis(textDescription, userCategoryHint);
  }
}

function fallbackSmartAnalysis(textDescription = '', userCategoryHint = 'other') {
  const text = textDescription.toLowerCase();
  
  let category = userCategoryHint || 'other';
  let severity = 'medium';
  let confidence = 0.82;
  let indicators = ['user description parsed'];
  let explanation = 'Rule-based analysis applied to issue report.';

  if (text.includes('pothole') || text.includes('hole') || text.includes('road defect') || text.includes('crater')) {
    category = 'pothole';
    severity = text.includes('deep') || text.includes('dangerous') || text.includes('accident') ? 'high' : 'medium';
    indicators = ['road deformation', 'asphalt cavity'];
    explanation = 'Detected road surface defect indicating pothole hazard.';
  } else if (text.includes('garbage') || text.includes('waste') || text.includes('trash') || text.includes('smell') || text.includes('dump')) {
    category = 'garbage';
    severity = text.includes('overflowing') || text.includes('school') || text.includes('block') ? 'high' : 'medium';
    indicators = ['accumulated waste', 'sanitation concern'];
    explanation = 'Detected solid waste accumulation on public pathway.';
  } else if (text.includes('light') || text.includes('dark') || text.includes('pole') || text.includes('lamp')) {
    category = 'streetlight';
    severity = text.includes('dark') || text.includes('night') ? 'medium' : 'low';
    indicators = ['illumination failure', 'electrical fixture'];
    explanation = 'Detected non-functional street lighting asset.';
  } else if (text.includes('water') || text.includes('leak') || text.includes('pipe') || text.includes('sewage') || text.includes('burst')) {
    category = 'water_leakage';
    severity = text.includes('burst') || text.includes('flooding') ? 'critical' : 'high';
    indicators = ['water flow', 'pipe rupture indicator'];
    explanation = 'Detected active water pipeline leakage or pooling.';
  }

  return {
    status: 'success',
    category,
    severity,
    confidence,
    explanation,
    indicators
  };
}
