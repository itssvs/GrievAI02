import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/issues/[id]
 * 
 * Returns detailed information about a specific systemic issue:
 * - Issue summary
 * - Related grievances
 * - Historical recurrence
 * - Recommendations
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Fetch systemic issue with all related data
    const issue = await prisma.systemicIssue.findUnique({
      where: { id },
      include: {
        recommendations: {
          orderBy: {
            confidence_score: 'desc',
          },
        },
      },
    });

    if (!issue) {
      return NextResponse.json(
        { error: 'Systemic issue not found' },
        { status: 404 }
      );
    }

    // Fetch related grievances
    const relatedGrievances = await prisma.grievance.findMany({
      where: {
        issue_category: issue.issue_category,
        district: issue.district,
      },
      orderBy: {
        created_at: 'desc',
      },
      take: 10, // Most recent 10 grievances
    });

    // Calculate vulnerability breakdown
    const vulnerabilityBreakdown = await prisma.grievance.groupBy({
      by: ['vulnerability_level'],
      where: {
        issue_category: issue.issue_category,
        district: issue.district,
      },
      _count: {
        id: true,
      },
    });

    // Calculate average days pending
    const avgDaysPending = await prisma.grievance.aggregate({
      where: {
        issue_category: issue.issue_category,
        district: issue.district,
      },
      _avg: {
        days_pending: true,
      },
    });

    return NextResponse.json({
      issue,
      relatedGrievances,
      vulnerabilityBreakdown,
      avgDaysPending: Math.round(avgDaysPending._avg.days_pending || 0),
    });
  } catch (error) {
    console.error('Issue detail error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issue details' },
      { status: 500 }
    );
  }
}
