import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { classifyComplaint } from '@/lib/services/nlp';
import { detectSystemicIssues } from '@/lib/services/systemic-detection';
import { generateRecommendations } from '@/lib/services/recommendations';
import { z } from 'zod';

/**
 * POST /api/grievances/ingest
 * 
 * Ingest a new citizen grievance and trigger intelligence pipeline:
 * 1. Store raw grievance
 * 2. Run NLP classification
 * 3. Trigger systemic issue detection
 * 4. Generate recommendations if new systemic issue detected
 */

const grievanceSchema = z.object({
  complaint_text: z.string().min(10, 'Complaint must be at least 10 characters'),
  district: z.string().min(1, 'District is required'),
  ward: z.string().optional(),
  days_pending: z.number().min(0, 'Days pending must be non-negative'),
  source_portal: z.enum(['CM_HELPLINE', 'WEB_PORTAL', 'MOBILE_APP', 'OTHER']),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = grievanceSchema.parse(body);

    // Step 1: Run NLP classification
    const classification = classifyComplaint(validatedData.complaint_text);

    // Step 2: Store grievance with classification
    const grievance = await prisma.grievance.create({
      data: {
        complaint_text: validatedData.complaint_text,
        district: validatedData.district,
        ward: validatedData.ward,
        days_pending: validatedData.days_pending,
        source_portal: validatedData.source_portal,
        issue_category: classification.issue_category,
        severity: classification.severity,
        vulnerability_level: classification.vulnerability_level,
      },
    });

    // Step 3: Run systemic issue detection
    const detectionResult = await detectSystemicIssues();

    // Step 4: Generate recommendations for newly created systemic issues
    if (detectionResult.created > 0) {
      const newIssues = await prisma.systemicIssue.findMany({
        where: {
          issue_category: classification.issue_category,
          district: validatedData.district,
          status: 'ACTIVE',
        },
        orderBy: {
          first_detected: 'desc',
        },
        take: 1,
      });

      if (newIssues.length > 0) {
        const newIssue = newIssues[0];
        await generateRecommendations(newIssue.id, {
          issue_category: newIssue.issue_category,
          district: newIssue.district,
          total_complaints: newIssue.total_complaints,
          recurrence_count: newIssue.recurrence_count,
        });
      }
    }

    return NextResponse.json(
      {
        grievance,
        classification,
        detectionResult,
        message: 'Grievance ingested and processed successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Grievance ingestion error:', error);
    return NextResponse.json(
      { error: 'Failed to ingest grievance' },
      { status: 500 }
    );
  }
}
