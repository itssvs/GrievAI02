import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/issues
 * 
 * Returns list of systemic issues with filters and sorting
 * Query params:
 * - status: filter by ACTIVE, RESOLVED, MONITORING
 * - district: filter by district name
 * - orderBy: priority, complaints, recent
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'ACTIVE';
    const district = searchParams.get('district');
    const orderByParam = searchParams.get('orderBy') || 'priority';

    // Build orderBy clause
    const orderByMap: Record<string, any> = {
      priority: { priority_score: 'desc' },
      complaints: { total_complaints: 'desc' },
      recent: { last_updated: 'desc' },
    };

    const issues = await prisma.systemicIssue.findMany({
      where: {
        status: status || undefined,
        district: district || undefined,
      },
      orderBy: orderByMap[orderByParam] || orderByMap.priority,
      include: {
        recommendations: {
          orderBy: {
            confidence_score: 'desc',
          },
          take: 3, // Top 3 recommendations per issue
        },
      },
    });

    return NextResponse.json(issues);
  } catch (error) {
    console.error('Issues list error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    );
  }
}
