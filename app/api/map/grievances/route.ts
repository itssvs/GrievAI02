import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/map/grievances
 * 
 * Returns grievance data with geographic coordinates for map visualization
 * Includes clustering metadata for performance
 */

// Mock coordinates for districts (in production, these would come from a geocoding service or database)
const DISTRICT_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'District A': { lat: 13.0827, lng: 80.2707 }, // Chennai area
  'District B': { lat: 13.0475, lng: 80.2824 },
  'District C': { lat: 13.0569, lng: 80.2425 },
  'District D': { lat: 13.0381, lng: 80.2297 },
};

// Add slight randomization to coordinates for better clustering visualization
function addJitter(coord: number, range: number = 0.02): number {
  return coord + (Math.random() - 0.5) * range;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // Filter by systemic issue status
    const category = searchParams.get('category'); // Filter by issue category
    const vulnerability = searchParams.get('vulnerability'); // Filter by vulnerability level

    // Fetch grievances with optional filters
    const grievances = await prisma.grievance.findMany({
      where: {
        ...(category && { issue_category: category }),
        ...(vulnerability && { vulnerability_level: vulnerability }),
      },
      select: {
        id: true,
        complaint_text: true,
        issue_category: true,
        severity: true,
        vulnerability_level: true,
        district: true,
        ward: true,
        days_pending: true,
        source_portal: true,
        created_at: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Add coordinates to each grievance
    const grievancesWithCoords = grievances.map((grievance) => {
      const baseCoords = DISTRICT_COORDINATES[grievance.district] || { lat: 13.0827, lng: 80.2707 };
      
      return {
        ...grievance,
        coordinates: {
          lat: addJitter(baseCoords.lat),
          lng: addJitter(baseCoords.lng),
        },
      };
    });

    // Also fetch systemic issues with their locations
    const systemicIssues = await prisma.systemicIssue.findMany({
      where: {
        ...(status && { status }),
      },
      select: {
        id: true,
        issue_category: true,
        district: true,
        total_complaints: true,
        priority_score: true,
        status: true,
      },
    });

    const systemicIssuesWithCoords = systemicIssues.map((issue) => {
      const coords = DISTRICT_COORDINATES[issue.district] || { lat: 13.0827, lng: 80.2707 };
      
      return {
        ...issue,
        coordinates: coords, // Systemic issues use exact district coordinates
      };
    });

    // Calculate summary statistics for map view
    const summary = {
      totalGrievances: grievances.length,
      byCategory: grievances.reduce((acc: Record<string, number>, g) => {
        acc[g.issue_category] = (acc[g.issue_category] || 0) + 1;
        return acc;
      }, {}),
      bySeverity: grievances.reduce((acc: Record<string, number>, g) => {
        acc[g.severity] = (acc[g.severity] || 0) + 1;
        return acc;
      }, {}),
      byDistrict: grievances.reduce((acc: Record<string, number>, g) => {
        acc[g.district] = (acc[g.district] || 0) + 1;
        return acc;
      }, {}),
    };

    return NextResponse.json({
      grievances: grievancesWithCoords,
      systemicIssues: systemicIssuesWithCoords,
      summary,
      metadata: {
        total: grievancesWithCoords.length,
        filters: {
          status,
          category,
          vulnerability,
        },
      },
    });
  } catch (error) {
    console.error('Map data error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch map data' },
      { status: 500 }
    );
  }
}
