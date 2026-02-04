import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/analytics
 * 
 * Returns aggregated data for dashboard visualizations:
 * - Complaints by issue category
 * - District-level issue density
 * - Trend over time
 */
export async function GET() {
  try {
    // 1. Complaints grouped by issue category
    const complaintsByCategory = await prisma.grievance.groupBy({
      by: ['issue_category'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    // 2. District-level issue density (systemic issues per district)
    const issuesByDistrict = await prisma.systemicIssue.groupBy({
      by: ['district'],
      where: {
        status: 'ACTIVE',
      },
      _count: {
        id: true,
      },
      _sum: {
        total_complaints: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    // 3. Grievances trend over last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const grievancesTrend = await prisma.grievance.groupBy({
      by: ['created_at'],
      where: {
        created_at: {
          gte: thirtyDaysAgo,
        },
      },
      _count: {
        id: true,
      },
    });

    // Group by date (strip time)
    const trendByDate = grievancesTrend.reduce((acc: any, item) => {
      const date = item.created_at.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = 0;
      }
      acc[date] += item._count.id;
      return acc;
    }, {});

    return NextResponse.json({
      complaintsByCategory: complaintsByCategory.map(item => ({
        category: item.issue_category,
        count: item._count.id,
      })),
      issuesByDistrict: issuesByDistrict.map(item => ({
        district: item.district,
        issueCount: item._count.id,
        totalComplaints: item._sum.total_complaints || 0,
      })),
      grievancesTrend: Object.entries(trendByDate).map(([date, count]) => ({
        date,
        count,
      })),
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}
