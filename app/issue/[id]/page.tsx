import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, AlertTriangle, TrendingUp, Users, Clock } from 'lucide-react';

async function getIssueDetails(id: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/issues/${id}`, { cache: 'no-store' });
    
    if (!res.ok) {
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error('Issue details fetch error:', error);
    return null;
  }
}

export default async function IssuePage({ params }: { params: { id: string } }) {
  const data = await getIssueDetails(params.id);

  if (!data) {
    notFound();
  }

  const { issue, relatedGrievances, vulnerabilityBreakdown, avgDaysPending } = data;

  const getSeverityColor = (score: number) => {
    if (score >= 8) return 'bg-red-100 text-red-800';
    if (score >= 6) return 'bg-orange-100 text-orange-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Issue Summary Header */}
        <div className="mb-8">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold capitalize text-slate-900">
                {issue.issue_category.replace('_', ' ')} Crisis in {issue.district}
              </h1>
              <p className="text-lg text-slate-600">
                Systemic issue affecting {issue.total_complaints} citizens
              </p>
            </div>
            <Badge className={`${getSeverityColor(issue.priority_score)} text-lg px-4 py-2`}>
              Priority: {issue.priority_score.toFixed(1)}
            </Badge>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="mb-8 grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Complaints</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{issue.total_complaints}</div>
              <p className="text-xs text-muted-foreground">Citizens affected</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Days Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgDaysPending}</div>
              <p className="text-xs text-muted-foreground">Days waiting for resolution</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recurrence</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{issue.recurrence_count}</div>
              <p className="text-xs text-muted-foreground">Times detected</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <Badge variant={issue.status === 'ACTIVE' ? 'destructive' : 'secondary'}>
                  {issue.status}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Current state</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Why This Is Systemic */}
          <Card>
            <CardHeader>
              <CardTitle>Why This Is Classified as Systemic</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-2 font-semibold text-slate-900">Pattern Detection</h4>
                <p className="text-slate-600">
                  This issue was flagged as systemic because {issue.total_complaints} similar complaints
                  were received from {issue.district} within a short timeframe, exceeding the threshold
                  for {issue.issue_category} issues.
                </p>
              </div>
              <div>
                <h4 className="mb-2 font-semibold text-slate-900">Geographic Concentration</h4>
                <p className="text-slate-600">
                  All complaints originate from {issue.district}, suggesting a localized infrastructure
                  or administrative failure rather than isolated incidents.
                </p>
              </div>
              <div>
                <h4 className="mb-2 font-semibold text-slate-900">Vulnerability Impact</h4>
                <div className="mt-2 space-y-2">
                  {vulnerabilityBreakdown.map((v: any) => (
                    <div key={v.vulnerability_level} className="flex justify-between text-sm">
                      <span className="capitalize text-slate-600">{v.vulnerability_level}:</span>
                      <span className="font-semibold">{v._count.id} citizens</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommended Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Recommended Administrative Actions</CardTitle>
              <CardDescription>Data-driven interventions to resolve this systemic issue</CardDescription>
            </CardHeader>
            <CardContent>
              {issue.recommendations && issue.recommendations.length > 0 ? (
                <div className="space-y-4">
                  {issue.recommendations.map((rec: any, index: number) => (
                    <div key={rec.id} className="rounded-lg border bg-slate-50 p-4">
                      <div className="mb-2 flex items-start justify-between">
                        <span className="rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                          Recommendation {index + 1}
                        </span>
                        <Badge variant="secondary">
                          {(rec.confidence_score * 100).toFixed(0)}% confidence
                        </Badge>
                      </div>
                      <p className="mb-2 text-sm text-slate-900">{rec.recommendation_text}</p>
                      {rec.department && (
                        <p className="text-xs text-slate-600">
                          <strong>Department:</strong> {rec.department}
                        </p>
                      )}
                      {rec.estimated_impact && (
                        <p className="mt-1 text-xs text-slate-600">
                          <strong>Expected Impact:</strong> {rec.estimated_impact}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No recommendations available yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Historical Recurrence */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Historical Pattern</CardTitle>
            <CardDescription>Timeline of when this systemic issue has been detected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border bg-slate-50 p-4">
                <div>
                  <p className="font-semibold text-slate-900">First Detected</p>
                  <p className="text-sm text-slate-600">
                    {new Date(issue.first_detected).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Last Updated</p>
                  <p className="text-sm text-slate-600">
                    {new Date(issue.last_updated).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Recurrence Count</p>
                  <p className="text-sm text-slate-600">{issue.recurrence_count} times</p>
                </div>
              </div>
              {issue.recurrence_count > 1 && (
                <div className="rounded-lg border-l-4 border-orange-500 bg-orange-50 p-4">
                  <p className="text-sm text-orange-800">
                    <strong>Note:</strong> This issue has recurred {issue.recurrence_count} times,
                    suggesting deeper structural problems that may require systemic reform rather than
                    quick fixes.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Sample Grievances */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Sample Citizen Grievances</CardTitle>
            <CardDescription>Recent complaints contributing to this systemic issue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {relatedGrievances.slice(0, 5).map((grievance: any) => (
                <div key={grievance.id} className="rounded-lg border p-4">
                  <div className="mb-2 flex items-start justify-between">
                    <Badge variant="outline" className="capitalize">
                      {grievance.vulnerability_level} vulnerability
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {grievance.days_pending} days pending
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{grievance.complaint_text}</p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
                    <span>Ward: {grievance.ward || 'N/A'}</span>
                    <span>Source: {grievance.source_portal}</span>
                    <span>
                      Filed: {new Date(grievance.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
