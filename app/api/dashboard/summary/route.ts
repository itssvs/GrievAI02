import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/dashboard/summary
 * 
 * Returns KPI metrics for the governance dashboard:
 * - Total grievances ingested
 * - Systemic issues detected
 * - High-priority unresolved issues
 * - Vulnerable citizens affected
 */
export async function GET() {
  try {
    // Total grievances count
    const totalGrievances = await prisma.grievance.count();

    // Total systemic issues detected (all time)
    const systemicIssuesDetected = await prisma.systemicIssue.count();

    // High-priority unresolved issues (priority_score >= 7)
    const highPriorityIssues = await prisma.systemicIssue.count({
      where: {
        status: 'ACTIVE',
        priority_score: {
          gte: 7,
        },
      },
    });

    // Vulnerable citizens affected (high vulnerability level grievances)
    const vulnerableCitizens = await prisma.grievance.count({
      where: {
        vulnerability_level: 'high',
      },
    });

    return NextResponse.json({
      totalGrievances,
      systemicIssuesDetected,
      highPriorityIssues,
      vulnerableCitizens,
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard summary' },
      { status: 500 }
    );
  }
}
