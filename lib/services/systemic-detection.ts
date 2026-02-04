/**
 * Systemic Issue Detection Engine
 * 
 * Analyzes grievance patterns to identify systemic issues requiring administrative intervention.
 * 
 * Detection logic:
 * - Aggregate grievances by category + district
 * - Apply threshold: if count >= threshold, flag as systemic
 * - Calculate priority score based on impact
 */

import prisma from '@/lib/prisma';

// Configuration: Thresholds for systemic issue detection
const SYSTEMIC_THRESHOLD = {
  pension: 2,      // 2+ pension complaints in same district = systemic
  welfare: 2,
  utilities: 2,
  health: 2,
  education: 1,    // Even 1 school complaint may indicate systemic issue
  employment: 2,
  other: 3,
};

export interface DetectionResult {
  created: number;
  updated: number;
  resolved: number;
}

/**
 * Run systemic issue detection across all active grievances
 * 
 * Process:
 * 1. Group grievances by issue_category + district
 * 2. Check if count exceeds threshold
 * 3. Create or update SystemicIssue record
 * 4. Calculate priority score
 */
export async function detectSystemicIssues(): Promise<DetectionResult> {
  let created = 0;
  let updated = 0;
  let resolved = 0;

  // Aggregate grievances by category and district
  const aggregations = await prisma.grievance.groupBy({
    by: ['issue_category', 'district'],
    _count: {
      id: true,
    },
    _avg: {
      days_pending: true,
    },
  });

  for (const agg of aggregations) {
    const threshold = SYSTEMIC_THRESHOLD[agg.issue_category as keyof typeof SYSTEMIC_THRESHOLD] || 3;

    // Check if exceeds threshold
    if (agg._count.id >= threshold) {
      // Fetch related grievances for priority calculation
      const grievances = await prisma.grievance.findMany({
        where: {
          issue_category: agg.issue_category,
          district: agg.district,
        },
      });

      // Calculate priority score
      const priorityScore = calculatePriorityScore(grievances);

      // Check if systemic issue already exists
      const existing = await prisma.systemicIssue.findFirst({
        where: {
          issue_category: agg.issue_category,
          district: agg.district,
          status: 'ACTIVE',
        },
      });

      if (existing) {
        // Update existing issue
        await prisma.systemicIssue.update({
          where: { id: existing.id },
          data: {
            total_complaints: agg._count.id,
            priority_score: priorityScore,
            recurrence_count: existing.recurrence_count + 1,
            last_updated: new Date(),
          },
        });
        updated++;
      } else {
        // Create new systemic issue
        await prisma.systemicIssue.create({
          data: {
            issue_category: agg.issue_category,
            district: agg.district,
            total_complaints: agg._count.id,
            priority_score: priorityScore,
            recurrence_count: 1,
            status: 'ACTIVE',
          },
        });
        created++;
      }
    } else {
      // Below threshold: mark as resolved if exists
      const existing = await prisma.systemicIssue.findFirst({
        where: {
          issue_category: agg.issue_category,
          district: agg.district,
          status: 'ACTIVE',
        },
      });

      if (existing) {
        await prisma.systemicIssue.update({
          where: { id: existing.id },
          data: { status: 'RESOLVED' },
        });
        resolved++;
      }
    }
  }

  return { created, updated, resolved };
}

/**
 * Calculate impact-weighted priority score
 * 
 * Formula:
 * Priority Score = (Avg Days Pending / 10) × Total Complaints × Vulnerability Weight
 * 
 * Vulnerability Weights:
 * - high: 2.0
 * - medium: 1.5
 * - low: 1.2
 * - none: 1.0
 */
function calculatePriorityScore(grievances: any[]): number {
  const totalComplaints = grievances.length;
  const avgDaysPending = grievances.reduce((sum, g) => sum + g.days_pending, 0) / totalComplaints;

  // Calculate weighted vulnerability
  const vulnerabilityWeights = {
    high: 2.0,
    medium: 1.5,
    low: 1.2,
    none: 1.0,
  };

  const avgVulnerabilityWeight =
    grievances.reduce((sum, g) => {
      return sum + (vulnerabilityWeights[g.vulnerability_level as keyof typeof vulnerabilityWeights] || 1.0);
    }, 0) / totalComplaints;

  // Priority score formula
  const priorityScore = (avgDaysPending / 10) * totalComplaints * avgVulnerabilityWeight;

  return Math.round(priorityScore * 10) / 10; // Round to 1 decimal
}

/**
 * Get systemic issues with filters
 */
export async function getSystemicIssues(filters?: {
  status?: string;
  district?: string;
  orderBy?: 'priority' | 'complaints' | 'recent';
}) {
  const orderByMap = {
    priority: { priority_score: 'desc' as const },
    complaints: { total_complaints: 'desc' as const },
    recent: { last_updated: 'desc' as const },
  };

  return prisma.systemicIssue.findMany({
    where: {
      status: filters?.status,
      district: filters?.district,
    },
    orderBy: orderByMap[filters?.orderBy || 'priority'],
    include: {
      recommendations: {
        orderBy: {
          confidence_score: 'desc',
        },
      },
    },
  });
}
