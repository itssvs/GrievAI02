'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Layers, Filter, Loader2 } from 'lucide-react';

// Dynamic import to avoid SSR issues with Leaflet
const Map = dynamic(() => import('@/components/map/leaflet-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[600px] items-center justify-center bg-slate-100 rounded-lg">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-600" />
        <p className="text-slate-600">Loading map...</p>
      </div>
    </div>
  ),
});

interface Grievance {
  id: string;
  complaint_text: string;
  issue_category: string;
  severity: string;
  vulnerability_level: string;
  district: string;
  ward: string | null;
  days_pending: number;
  coordinates: {
    lat: number;
    lng: number;
  };
}

interface SystemicIssue {
  id: string;
  issue_category: string;
  district: string;
  total_complaints: number;
  priority_score: number;
  status: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

interface MapData {
  grievances: Grievance[];
  systemicIssues: SystemicIssue[];
  summary: {
    totalGrievances: number;
    byCategory: Record<string, number>;
    bySeverity: Record<string, number>;
    byDistrict: Record<string, number>;
  };
}

export default function ClusterMapView() {
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSystemicIssues, setShowSystemicIssues] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<string | null>(null);

  useEffect(() => {
    fetchMapData();
  }, [categoryFilter, severityFilter]);

  const fetchMapData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter) params.append('category', categoryFilter);
      if (severityFilter) params.append('severity', severityFilter);

      const response = await fetch(`/api/map/grievances?${params.toString()}`);
      const data = await response.json();
      setMapData(data);
    } catch (error) {
      console.error('Failed to fetch map data:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = mapData ? Object.keys(mapData.summary.byCategory) : [];
  const severities = ['low', 'medium', 'high', 'critical'];

  return (
    <div className="space-y-6">
      {/* Map Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Geographic Distribution of Grievances
              </CardTitle>
              <CardDescription>
                Interactive cluster map showing grievance locations and systemic issue hotspots
              </CardDescription>
            </div>
            <Button
              variant={showSystemicIssues ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowSystemicIssues(!showSystemicIssues)}
            >
              <Layers className="mr-2 h-4 w-4" />
              {showSystemicIssues ? 'Hide' : 'Show'} Systemic Issues
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 space-y-3">
            <div>
              <label className="mb-2 flex items-center text-sm font-medium text-slate-700">
                <Filter className="mr-2 h-4 w-4" />
                Filter by Category
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={categoryFilter === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCategoryFilter(null)}
                >
                  All Categories
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={categoryFilter === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCategoryFilter(category)}
                  >
                    <span className="capitalize">{category.replace('_', ' ')}</span>
                    {mapData && (
                      <Badge variant="secondary" className="ml-2">
                        {mapData.summary.byCategory[category]}
                      </Badge>
                    )}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 flex items-center text-sm font-medium text-slate-700">
                <Filter className="mr-2 h-4 w-4" />
                Filter by Severity
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={severityFilter === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSeverityFilter(null)}
                >
                  All Severities
                </Button>
                {severities.map((severity) => (
                  <Button
                    key={severity}
                    variant={severityFilter === severity ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSeverityFilter(severity)}
                  >
                    <span className="capitalize">{severity}</span>
                    {mapData && mapData.summary.bySeverity[severity] && (
                      <Badge variant="secondary" className="ml-2">
                        {mapData.summary.bySeverity[severity]}
                      </Badge>
                    )}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Map */}
          {loading ? (
            <div className="flex h-[600px] items-center justify-center bg-slate-100 rounded-lg">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-600" />
                <p className="text-slate-600">Loading map data...</p>
              </div>
            </div>
          ) : mapData ? (
            <Map
              grievances={mapData.grievances}
              systemicIssues={showSystemicIssues ? mapData.systemicIssues : []}
            />
          ) : (
            <div className="flex h-[600px] items-center justify-center bg-slate-100 rounded-lg">
              <p className="text-slate-600">No data available</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Map Legend */}
      {mapData && (
        <Card>
          <CardHeader>
            <CardTitle>Map Legend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <h4 className="mb-2 font-semibold text-slate-900">Grievance Markers</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded-full bg-blue-500" />
                    <span>Individual Grievances</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                      5
                    </div>
                    <span>Cluster (multiple grievances)</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-slate-900">Systemic Issues</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded-full bg-red-600" />
                    <span>High Priority (8+)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded-full bg-orange-500" />
                    <span>Medium Priority (6-8)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded-full bg-yellow-500" />
                    <span>Low Priority (&lt;6)</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-slate-900">Districts</h4>
                <div className="space-y-1 text-sm">
                  {Object.entries(mapData.summary.byDistrict).map(([district, count]) => (
                    <div key={district} className="flex justify-between">
                      <span className="text-slate-600">{district}:</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-slate-900">Interaction</h4>
                <div className="space-y-1 text-sm text-slate-600">
                  <p>• Click markers for details</p>
                  <p>• Click clusters to zoom in</p>
                  <p>• Drag to pan the map</p>
                  <p>• Scroll to zoom</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
