/**
 * Priority Engine for CivicLens
 * Computes a transparent, deterministic priority score (0-100)
 * Weighted Formula:
 * - Severity: 40%
 * - Nearby Duplicates Count: 20%
 * - Location Importance: 20%
 * - Issue Age: 20%
 */
export function calculatePriorityScore({ severity = 'medium', duplicateCount = 0, addressText = '', createdAt = new Date() }) {
  // 1. Severity Score (Max 40 points)
  let severityScore = 20; // medium default
  const sevLower = (severity || 'medium').toLowerCase();
  if (sevLower === 'critical') severityScore = 40;
  else if (sevLower === 'high') severityScore = 30;
  else if (sevLower === 'medium') severityScore = 20;
  else if (sevLower === 'low') severityScore = 10;

  // 2. Nearby Duplicates Score (Max 20 points)
  let duplicateScore = 0;
  if (duplicateCount >= 3) duplicateScore = 20;
  else if (duplicateCount === 2) duplicateScore = 15;
  else if (duplicateCount === 1) duplicateScore = 10;

  // 3. Location Importance Score (Max 20 points)
  let locationScore = 15; // default public area
  const addr = (addressText || '').toLowerCase();
  if (addr.includes('ring road') || addr.includes('highway') || addr.includes('hospital') || addr.includes('school') || addr.includes('metro') || addr.includes('main')) {
    locationScore = 20; // high-traffic / sensitive zone
  }

  // 4. Age Factor Score (Max 20 points)
  let ageScore = 5; // new report default
  const createdDate = new Date(createdAt);
  const hoursOld = Math.max(0, (new Date() - createdDate) / (1000 * 60 * 60));

  if (hoursOld > 48) ageScore = 20;
  else if (hoursOld > 24) ageScore = 15;
  else if (hoursOld > 6) ageScore = 10;

  const finalScore = Math.min(100, Math.max(0, severityScore + duplicateScore + locationScore + ageScore));

  let priorityLevel = 'low';
  if (finalScore >= 75) priorityLevel = 'critical';
  else if (finalScore >= 55) priorityLevel = 'high';
  else if (finalScore >= 35) priorityLevel = 'medium';

  return {
    final_score: finalScore,
    priority_level: priorityLevel,
    breakdown: {
      severityScore,
      duplicateScore,
      locationScore,
      ageScore,
      formulaText: `Severity (${severityScore}/40) + Duplicates (${duplicateScore}/20) + Location (${locationScore}/20) + Age (${ageScore}/20)`
    }
  };
}
