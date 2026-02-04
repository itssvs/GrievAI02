import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import ClusterMapView from '@/components/map/cluster-map-view';

export const metadata = {
  title: 'Geographic Map - GrievAI',
  description: 'Interactive cluster map showing geographic distribution of citizen grievances',
};

export default function MapPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Geographic Intelligence</h1>
                <p className="text-sm text-slate-600">Cluster map visualization of grievances and systemic issues</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <ClusterMapView />
      </main>
    </div>
  );
}
