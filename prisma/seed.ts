import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Seed sample grievances
  const grievances = await Promise.all([
    prisma.grievance.create({
      data: {
        complaint_text: 'Pension not received for 3 months despite multiple visits to office. I am 78 years old widow with no other income source.',
        issue_category: 'pension',
        severity: 'critical',
        vulnerability_level: 'high',
        district: 'District A',
        ward: 'Ward 12',
        days_pending: 92,
        source_portal: 'CM_HELPLINE',
      },
    }),
    prisma.grievance.create({
      data: {
        complaint_text: 'My elderly father has not received pension for last 2 months. He is 82 and depends entirely on this.',
        issue_category: 'pension',
        severity: 'high',
        vulnerability_level: 'high',
        district: 'District A',
        ward: 'Ward 15',
        days_pending: 63,
        source_portal: 'WEB_PORTAL',
      },
    }),
    prisma.grievance.create({
      data: {
        complaint_text: 'Widow pension stopped without notice. I have a disability certificate and depend on this pension.',
        issue_category: 'pension',
        severity: 'critical',
        vulnerability_level: 'high',
        district: 'District A',
        ward: 'Ward 12',
        days_pending: 45,
        source_portal: 'MOBILE_APP',
      },
    }),
    prisma.grievance.create({
      data: {
        complaint_text: 'Street lights not working in our area for 2 weeks. Safety concern for residents.',
        issue_category: 'utilities',
        severity: 'medium',
        vulnerability_level: 'none',
        district: 'District B',
        ward: 'Ward 8',
        days_pending: 14,
        source_portal: 'CM_HELPLINE',
      },
    }),
    prisma.grievance.create({
      data: {
        complaint_text: 'Water supply irregular. Only 2 hours per day instead of promised 6 hours.',
        issue_category: 'utilities',
        severity: 'high',
        vulnerability_level: 'low',
        district: 'District B',
        ward: 'Ward 9',
        days_pending: 28,
        source_portal: 'WEB_PORTAL',
      },
    }),
    prisma.grievance.create({
      data: {
        complaint_text: 'Applied for ration card 6 months ago but still not received. Family struggling without subsidized food.',
        issue_category: 'welfare',
        severity: 'high',
        vulnerability_level: 'medium',
        district: 'District C',
        ward: 'Ward 3',
        days_pending: 180,
        source_portal: 'MOBILE_APP',
      },
    }),
    prisma.grievance.create({
      data: {
        complaint_text: 'School building in poor condition. Roof leaking, children sitting on floor.',
        issue_category: 'education',
        severity: 'high',
        vulnerability_level: 'medium',
        district: 'District A',
        ward: 'Ward 10',
        days_pending: 120,
        source_portal: 'CM_HELPLINE',
      },
    }),
    prisma.grievance.create({
      data: {
        complaint_text: 'Primary health center lacks basic medicines. Patients sent away without treatment.',
        issue_category: 'health',
        severity: 'critical',
        vulnerability_level: 'medium',
        district: 'District B',
        ward: 'Ward 5',
        days_pending: 35,
        source_portal: 'WEB_PORTAL',
      },
    }),
  ]);

  console.log(`✅ Created ${grievances.length} sample grievances`);

  // Seed systemic issues (detected from grievance patterns)
  const systemicIssues = await Promise.all([
    prisma.systemicIssue.create({
      data: {
        issue_category: 'pension',
        district: 'District A',
        total_complaints: 3,
        priority_score: 8.5,
        recurrence_count: 2,
        status: 'ACTIVE',
        recommendations: {
          create: [
            {
              recommendation_text: 'Conduct pension beneficiary verification camp in District A wards 12, 15. Focus on elderly and widow pensioners.',
              confidence_score: 0.92,
              department: 'Social Welfare',
              estimated_impact: 'Resolve 80% of pending pension cases within 15 days',
            },
            {
              recommendation_text: 'Audit bank account linkages for pensioners. Common issue: accounts closed or changed without updating records.',
              confidence_score: 0.88,
              department: 'Social Welfare & Banking',
              estimated_impact: 'Restore payments to affected beneficiaries',
            },
          ],
        },
      },
    }),
    prisma.systemicIssue.create({
      data: {
        issue_category: 'utilities',
        district: 'District B',
        total_complaints: 2,
        priority_score: 6.2,
        recurrence_count: 1,
        status: 'ACTIVE',
        recommendations: {
          create: [
            {
              recommendation_text: 'Inspect water distribution infrastructure in District B wards 8-9. Likely pipeline or pump failure.',
              confidence_score: 0.85,
              department: 'Public Works & Water Supply',
              estimated_impact: 'Restore normal water supply within 7 days',
            },
          ],
        },
      },
    }),
    prisma.systemicIssue.create({
      data: {
        issue_category: 'welfare',
        district: 'District C',
        total_complaints: 1,
        priority_score: 5.8,
        recurrence_count: 1,
        status: 'ACTIVE',
        recommendations: {
          create: [
            {
              recommendation_text: 'Fast-track pending ration card applications older than 90 days. Deploy mobile enrollment teams if needed.',
              confidence_score: 0.79,
              department: 'Food & Civil Supplies',
              estimated_impact: 'Clear backlog of delayed applications',
            },
          ],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${systemicIssues.length} systemic issues with recommendations`);

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
