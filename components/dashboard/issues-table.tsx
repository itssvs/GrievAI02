'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

interface Issue {
  id: string;
  issue_category: string;
  district: string;
  total_complaints: number;
  vulnerability_level?: string;
  priority_score: number;
  status: string;
}

export default function IssuesTable({ issues }: { issues: Issue[] }) {
  if (!issues || issues.length === 0) {
    return (
      <div className="py-8 text-center text-slate-500">
        <p>No active systemic issues detected.</p>
        <p className="mt-2 text-sm">This is good news! Citizen grievances are being addressed effectively.</p>
      </div>
    );
  }

  const getSeverityColor = (score: number) => {
    if (score >= 8) return 'destructive';
    if (score >= 6) return 'default';
    return 'secondary';
  };

  const getStatusColor = (status: string) => {
    if (status === 'ACTIVE') return 'destructive';
    if (status === 'MONITORING') return 'default';
    return 'secondary';
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm font-medium text-slate-600">
            <th className="pb-3 pr-4">Issue Type</th>
            <th className="pb-3 pr-4">District</th>
            <th className="pb-3 pr-4">Complaints</th>
            <th className="pb-3 pr-4">Priority Score</th>
            <th className="pb-3 pr-4">Status</th>
            <th className="pb-3"></th>
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => (
            <tr key={issue.id} className="border-b transition-colors hover:bg-slate-50">
              <td className="py-4 pr-4">
                <span className="font-medium capitalize">{issue.issue_category.replace('_', ' ')}</span>
              </td>
              <td className="py-4 pr-4">
                <span className="text-slate-600">{issue.district}</span>
              </td>
              <td className="py-4 pr-4">
                <span className="font-semibold text-slate-900">{issue.total_complaints}</span>
              </td>
              <td className="py-4 pr-4">
                <Badge variant={getSeverityColor(issue.priority_score)}>
                  {issue.priority_score.toFixed(1)}
                </Badge>
              </td>
              <td className="py-4 pr-4">
                <Badge variant={getStatusColor(issue.status)}>
                  {issue.status}
                </Badge>
              </td>
              <td className="py-4">
                <Link href={`/issue/${issue.id}`}>
                  <Button variant="ghost" size="sm">
                    Details
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
