/**
 * NLP Classification Service
 * 
 * Current implementation: Deterministic rule-based classification
 * Architecture: Designed for easy replacement with ML models
 * 
 * Classification tasks:
 * 1. Issue category detection
 * 2. Severity assessment
 * 3. Vulnerability indicators
 */

export interface ClassificationResult {
  issue_category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  vulnerability_level: 'none' | 'low' | 'medium' | 'high';
}

// Keywords for issue category detection
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  pension: ['pension', 'retirement', 'old age', 'widow pension', 'disability pension'],
  welfare: ['ration card', 'subsidy', 'benefit', 'welfare scheme', 'food security'],
  utilities: ['water', 'electricity', 'street light', 'drainage', 'sanitation', 'sewage'],
  health: ['hospital', 'medicine', 'doctor', 'health center', 'medical', 'clinic'],
  education: ['school', 'teacher', 'classroom', 'education', 'mid-day meal', 'uniform'],
  employment: ['job card', 'nrega', 'employment', 'wage', 'work'],
};

// Keywords for vulnerability detection
const VULNERABILITY_KEYWORDS: Record<string, string[]> = {
  elderly: ['old', 'elderly', 'senior citizen', 'aged', '70', '75', '80', 'grandfather', 'grandmother'],
  disabled: ['disabled', 'disability', 'handicapped', 'wheelchair', 'blind', 'deaf'],
  widow: ['widow', 'widowed', 'husband died', 'late husband'],
  financial: ['poor', 'poverty', 'no income', 'struggle', 'cannot afford'],
};

// Keywords for severity assessment
const SEVERITY_KEYWORDS = {
  critical: ['urgent', 'emergency', 'critical', 'dying', 'starving', 'no food', 'severe'],
  high: ['months', 'long time', 'repeatedly', 'many times', 'still not', 'dangerous'],
  medium: ['weeks', 'delay', 'pending', 'waiting'],
};

/**
 * Classify complaint text into structured categories
 * 
 * @param complaint_text - Raw citizen complaint text
 * @returns Classification results
 */
export function classifyComplaint(complaint_text: string): ClassificationResult {
  const text = complaint_text.toLowerCase();

  // 1. Detect issue category
  const issue_category = detectIssueCategory(text);

  // 2. Assess severity
  const severity = assessSeverity(text);

  // 3. Detect vulnerability indicators
  const vulnerability_level = detectVulnerability(text);

  return {
    issue_category,
    severity,
    vulnerability_level,
  };
}

/**
 * Detect primary issue category using keyword matching
 */
function detectIssueCategory(text: string): string {
  let maxScore = 0;
  let detectedCategory = 'other';

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const score = keywords.filter(keyword => text.includes(keyword)).length;
    if (score > maxScore) {
      maxScore = score;
      detectedCategory = category;
    }
  }

  return detectedCategory;
}

/**
 * Assess complaint severity based on urgency indicators
 */
function assessSeverity(text: string): 'low' | 'medium' | 'high' | 'critical' {
  // Check for critical keywords
  if (SEVERITY_KEYWORDS.critical.some(keyword => text.includes(keyword))) {
    return 'critical';
  }

  // Check for high severity
  if (SEVERITY_KEYWORDS.high.some(keyword => text.includes(keyword))) {
    return 'high';
  }

  // Check for medium severity
  if (SEVERITY_KEYWORDS.medium.some(keyword => text.includes(keyword))) {
    return 'medium';
  }

  return 'low';
}

/**
 * Detect vulnerability indicators in complaint
 */
function detectVulnerability(text: string): 'none' | 'low' | 'medium' | 'high' {
  let vulnerabilityScore = 0;

  // Count vulnerability categories mentioned
  for (const keywords of Object.values(VULNERABILITY_KEYWORDS)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      vulnerabilityScore++;
    }
  }

  // Map score to level
  if (vulnerabilityScore >= 3) return 'high';
  if (vulnerabilityScore === 2) return 'medium';
  if (vulnerabilityScore === 1) return 'low';
  return 'none';
}

/**
 * ML-Ready Architecture Notes:
 * 
 * To replace with ML model:
 * 1. Keep the same function signature: classifyComplaint(text: string): ClassificationResult
 * 2. Replace implementation with model inference:
 *    - Load pre-trained model (BERT, RoBERTa, etc.)
 *    - Tokenize input text
 *    - Run inference
 *    - Return structured result
 * 
 * Example ML replacement:
 * 
 * import { pipeline } from '@huggingface/transformers';
 * 
 * const classifier = await pipeline('text-classification', 'model-name');
 * 
 * export async function classifyComplaint(text: string): Promise<ClassificationResult> {
 *   const result = await classifier(text);
 *   return mapModelOutputToResult(result);
 * }
 */
