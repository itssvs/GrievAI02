/**
 * Policy Recommendation Service
 * 
 * Generates administrative action recommendations based on systemic issue analysis.
 * Uses historical patterns and rule-based logic to suggest interventions.
 */

import prisma from '@/lib/prisma';

export interface RecommendationInput {
  issue_category: string;
  district: string;
  total_complaints: number;
  recurrence_count: number;
}

/**
 * Generate policy recommendations for a systemic issue
 */
export async function generateRecommendations(
  systemicIssueId: string,
  input: RecommendationInput
): Promise<void> {
  const recommendations = buildRecommendations(input);

  // Store recommendations in database
  for (const rec of recommendations) {
    await prisma.recommendation.create({
      data: {
        systemic_issue_id: systemicIssueId,
        recommendation_text: rec.text,
        confidence_score: rec.confidence,
        department: rec.department,
        estimated_impact: rec.impact,
      },
    });
  }
}

/**
 * Rule-based recommendation engine
 * Maps issue categories to administrative actions
 */
function buildRecommendations(input: RecommendationInput): Array<{
  text: string;
  confidence: number;
  department: string;
  impact: string;
}> {
  const { issue_category, district, total_complaints, recurrence_count } = input;

  // Base confidence decreases with recurrence (may indicate deeper issue)
  const baseConfidence = Math.max(0.6, 0.95 - (recurrence_count - 1) * 0.05);

  switch (issue_category) {
    case 'pension':
      return [
        {
          text: `Conduct pension beneficiary verification camp in ${district}. Deploy mobile teams to villages with high complaint density.`,
          confidence: baseConfidence,
          department: 'Social Welfare',
          impact: `Expected to resolve ${Math.round(total_complaints * 0.7)} cases within 15 days`,
        },
        {
          text: `Audit bank account linkages for pension beneficiaries in ${district}. Common causes: closed accounts, incorrect IFSCs, or Aadhaar-bank mismatch.`,
          confidence: baseConfidence - 0.05,
          department: 'Social Welfare & Banking',
          impact: 'Restore automated payments to affected beneficiaries',
        },
        {
          text: `Fast-track pending pension applications older than 60 days in ${district}.`,
          confidence: baseConfidence - 0.08,
          department: 'Social Welfare',
          impact: 'Clear application backlog within 30 days',
        },
      ];

    case 'welfare':
      return [
        {
          text: `Deploy mobile enrollment teams for welfare scheme registration in ${district}. Focus on underserved wards.`,
          confidence: baseConfidence,
          department: 'Food & Civil Supplies',
          impact: `Enroll ${total_complaints} pending beneficiaries`,
        },
        {
          text: `Review and expedite ration card applications pending over 90 days in ${district}.`,
          confidence: baseConfidence - 0.06,
          department: 'Food & Civil Supplies',
          impact: 'Clear backlog of delayed applications',
        },
      ];

    case 'utilities':
      return [
        {
          text: `Emergency inspection of water/electricity infrastructure in ${district}. Likely equipment failure or maintenance issue.`,
          confidence: baseConfidence,
          department: 'Public Works & Utilities',
          impact: 'Restore services within 7 days',
        },
        {
          text: `Conduct preventive maintenance survey in ${district} to identify at-risk infrastructure.`,
          confidence: baseConfidence - 0.07,
          department: 'Public Works',
          impact: 'Prevent future service disruptions',
        },
      ];

    case 'health':
      return [
        {
          text: `Emergency medicine stock replenishment for health centers in ${district}. Set up direct supply chain monitoring.`,
          confidence: baseConfidence,
          department: 'Health & Family Welfare',
          impact: 'Restore full medical services within 5 days',
        },
        {
          text: `Deploy mobile health units to underserved areas in ${district} as temporary measure.`,
          confidence: baseConfidence - 0.08,
          department: 'Health & Family Welfare',
          impact: 'Provide interim healthcare access',
        },
      ];

    case 'education':
      return [
        {
          text: `Conduct emergency infrastructure assessment of schools in ${district}. Prioritize safety concerns.`,
          confidence: baseConfidence,
          department: 'Education',
          impact: 'Identify and address critical safety issues',
        },
        {
          text: `Allocate emergency funds for school repairs and basic amenities in ${district}.`,
          confidence: baseConfidence - 0.05,
          department: 'Education & Finance',
          impact: 'Improve learning environment for affected students',
        },
      ];

    case 'employment':
      return [
        {
          text: `Organize job card renewal/verification drive in ${district}. Many cards may have expired or contain outdated information.`,
          confidence: baseConfidence,
          department: 'Rural Development',
          impact: 'Restore employment access to affected workers',
        },
        {
          text: `Investigate wage payment delays in ${district}. Review fund allocation and disbursement process.`,
          confidence: baseConfidence - 0.06,
          department: 'Rural Development & Finance',
          impact: 'Expedite pending wage payments',
        },
      ];

    default:
      return [
        {
          text: `Conduct detailed investigation into ${issue_category} complaints in ${district}. Issue requires specialized assessment.`,
          confidence: 0.7,
          department: 'District Administration',
          impact: 'Identify root cause and appropriate intervention',
        },
      ];
  }
}

/**
 * Get top recommendations across all active systemic issues
 */
export async function getTopRecommendations(limit: number = 10) {
  return prisma.recommendation.findMany({
    where: {
      systemic_issue: {
        status: 'ACTIVE',
      },
    },
    include: {
      systemic_issue: {
        select: {
          issue_category: true,
          district: true,
          priority_score: true,
        },
      },
    },
    orderBy: [
      { confidence_score: 'desc' },
      { systemic_issue: { priority_score: 'desc' } },
    ],
    take: limit,
  });
}
