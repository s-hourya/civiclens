import dbAsync from '../config/db.js';

/**
 * Calculates Haversine distance between two lat/lon coordinates in meters.
 */
export function calculateHaversineDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth radius in meters
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Calculates simple word token Jaccard text similarity (0.0 to 1.0)
 */
function calculateTextSimilarity(text1 = '', text2 = '') {
  const words1 = new Set(text1.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(w => w.length > 2));
  const words2 = new Set(text2.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(w => w.length > 2));
  
  if (words1.size === 0 || words2.size === 0) return 0;

  const intersection = new Set([...words1].filter(w => words2.has(w)));
  const union = new Set([...words1, ...words2]);
  
  return intersection.size / union.size;
}

/**
 * Detects nearby duplicate reports within 150m radius.
 */
export async function detectDuplicateIssues(latitude, longitude, category, description, excludeIssueId = null) {
  try {
    const RADIUS_METERS = 150;
    
    // Fetch non-resolved active issues from database
    let sql = `SELECT id, title, description, category, latitude, longitude, created_at, status FROM issues WHERE status != 'resolved' AND status != 'rejected'`;
    const params = [];
    if (excludeIssueId) {
      sql += ` AND id != ?`;
      params.push(excludeIssueId);
    }

    const existingIssues = await dbAsync.all(sql, params);

    const matches = [];

    for (const item of existingIssues) {
      const distance = calculateHaversineDistanceMeters(latitude, longitude, item.latitude, item.longitude);

      if (distance <= RADIUS_METERS) {
        const textSim = calculateTextSimilarity(description, `${item.title} ${item.description}`);
        const categoryMatch = item.category.toLowerCase() === category.toLowerCase();

        // Flag if within 150m and either category matches OR high text similarity
        if (categoryMatch || textSim > 0.15) {
          matches.push({
            issue_id: item.id,
            title: item.title,
            category: item.category,
            status: item.status,
            distance_meters: distance,
            text_similarity: Math.round(textSim * 100),
            reason: categoryMatch ? `Same category (${item.category}) within ${distance}m` : `High text similarity within ${distance}m`
          });
        }
      }
    }

    const isDuplicate = matches.length > 0;
    const summary = isDuplicate
      ? `${matches.length} similar report(s) found within 150m.`
      : 'No nearby duplicate reports found within 150m.';

    return {
      is_duplicate: isDuplicate,
      match_count: matches.length,
      summary,
      matches
    };
  } catch (err) {
    console.error('Duplicate detection error caught safely:', err.message);
    return {
      is_duplicate: false,
      match_count: 0,
      summary: 'No nearby duplicate reports detected.',
      matches: []
    };
  }
}
