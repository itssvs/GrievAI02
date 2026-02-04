import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, AlertCircle, Users, TrendingUp, FileWarning } from 'lucide-react';
import ComplaintsChart from '@/components/dashboard/complaints-chart';
import DistrictChart from '@/components/dashboard/district-chart';
import IssuesTable from '@/components/dashboard/issues-table';

async function getDashboardData() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    
    const [summaryRes, issuesRes, analyticsRes] = await Promise.all([
      fetch(`${baseUrl}/api/dashboard/summary`, { cache: 'no-store' }),
      fetch(`${baseUrl}/api/issues?status=ACTIVE&orderBy=priority`, { cache: 'no-store' }),
      fetch(`${baseUrl}/api/analytics`, { cache: 'no-store' }),
    ]);

    const summary = await summaryRes.json();
    const issues = await issuesRes.json();
    const analytics = await analyticsRes.json();

    return { summary, issues, analytics };
  } catch (error) {
    console.error('Dashboard data fetch error:', error);
    return {
      summary: {
        totalGrievances: 0,
        systemicIssuesDetected: 0,
        highPriorityIssues: 0,
        vulnerableCitizens: 0,
      },
      issues: [],
      analytics: {
        complaintsByCategory: [],
        issuesByDistrict: [],
      },
    };
  }
}

export default async function DashboardPage() {
  const { summary, issues, analytics } = await getDashboardData();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Governance Dashboard</h1>
                <p className="text-sm text-slate-600">Real-time citizen grievance intelligence</p>
              </div>
            </div>
            <Link href="/map">
              <Button variant="outline">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                View Map
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* KPI Cards */}
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Grievances</CardTitle>
              <FileWarning className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalGrievances.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Ingested from all portals</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Systemic Issues</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.systemicIssuesDetected.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Detected patterns</p>
            </CardContent>
          </Card>

          <Card className="border-orange-200 bg-orange-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High Priority</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-700">{summary.highPriorityIssues.toLocaleString()}</div>
              <p className="text-xs text-orange-600">Require immediate action</p>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vulnerable Citizens</CardTitle>
              <Users className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-700">{summary.vulnerableCitizens.toLocaleString()}</div>
              <p className="text-xs text-red-600">Elderly, disabled, widows</p>
            </CardContent>
          </Card>
        </div>

        {/* Priority Issues Table */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Priority Systemic Issues</CardTitle>
              <CardDescription>Issues ranked by impact and urgency requiring administrative intervention</CardDescription>
            </CardHeader>
            <CardContent>
              <IssuesTable issues={issues} />
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Complaints by Category</CardTitle>
              <CardDescription>Distribution of grievances across issue types</CardDescription>
            </CardHeader>
            <CardContent>
              <ComplaintsChart data={analytics.complaintsByCategory} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>District Issue Density</CardTitle>
              <CardDescription>Systemic issues detected per district</CardDescription>
            </CardHeader>
            <CardContent>
              <DistrictChart data={analytics.issuesByDistrict} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
