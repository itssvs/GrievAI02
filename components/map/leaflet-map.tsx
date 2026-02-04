'use client';

import { useEffect, useRef } from 'react';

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

interface LeafletMapProps {
  grievances: Grievance[];
  systemicIssues: SystemicIssue[];
}

export default function LeafletMap({ grievances, systemicIssues }: LeafletMapProps) {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<any>(null);
  const systemicMarkersRef = useRef<any[]>([]);

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;

    let L: any;
    let map: any;
    let markerClusterGroup: any;

    const initMap = async () => {
      // Dynamic imports to avoid SSR
      L = (await import('leaflet')).default;
      
      // Import Leaflet CSS
      if (typeof document !== 'undefined') {
        if (!document.querySelector('link[href*="leaflet.css"]')) {
          const leafletCSS = document.createElement('link');
          leafletCSS.rel = 'stylesheet';
          leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          document.head.appendChild(leafletCSS);
        }
        
        if (!document.querySelector('link[href*="MarkerCluster.css"]')) {
          const clusterCSS = document.createElement('link');
          clusterCSS.rel = 'stylesheet';
          clusterCSS.href = 'https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css';
          document.head.appendChild(clusterCSS);
          
          const clusterDefaultCSS = document.createElement('link');
          clusterDefaultCSS.rel = 'stylesheet';
          clusterDefaultCSS.href = 'https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css';
          document.head.appendChild(clusterDefaultCSS);
        }
      }
      
      const MarkerClusterGroup = (await import('leaflet.markercluster')).default;

      if (!mapContainerRef.current) return;

      // Clear existing map
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      // Initialize map
      map = L.map(mapContainerRef.current, {
        center: [13.0827, 80.2707],
        zoom: 12,
        zoomControl: true,
      });

      mapRef.current = map;

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      // Create marker cluster group
      markerClusterGroup = (L as any).markerClusterGroup({
        chunkedLoading: true,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 50,
        iconCreateFunction: (cluster: any) => {
          const count = cluster.getChildCount();
          let className = 'marker-cluster-';
          
          if (count < 5) {
            className += 'small';
          } else if (count < 10) {
            className += 'medium';
          } else {
            className += 'large';
          }

          return L.divIcon({
            html: `<div><span>${count}</span></div>`,
            className: 'marker-cluster ' + className,
            iconSize: L.point(40, 40),
          });
        },
      });

      markersRef.current = markerClusterGroup;

      // Create custom icon for grievances
      const grievanceIcon = (severity: string) => {
        const colorMap: Record<string, string> = {
          critical: '#dc2626',
          high: '#ea580c',
          medium: '#f59e0b',
          low: '#10b981',
        };

        return L.divIcon({
          html: `<div style="background-color: ${colorMap[severity] || '#3b82f6'}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
          className: '',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
      };

      // Add grievance markers
      grievances.forEach((grievance) => {
        const marker = L.marker(
          [grievance.coordinates.lat, grievance.coordinates.lng],
          { icon: grievanceIcon(grievance.severity) }
        );

        const popupContent = `
          <div style="min-width: 250px;">
            <h3 style="font-weight: bold; margin-bottom: 8px; color: #1e293b; font-size: 14px;">
              Grievance #${grievance.id.slice(0, 8)}
            </h3>
            <div style="margin-bottom: 8px;">
              <span style="display: inline-block; padding: 2px 8px; background-color: #e2e8f0; border-radius: 4px; font-size: 11px; text-transform: capitalize; margin-right: 4px;">
                ${grievance.issue_category.replace('_', ' ')}
              </span>
              <span style="display: inline-block; padding: 2px 8px; background-color: ${
                grievance.severity === 'critical' ? '#fee2e2' :
                grievance.severity === 'high' ? '#fed7aa' :
                grievance.severity === 'medium' ? '#fef3c7' : '#d1fae5'
              }; border-radius: 4px; font-size: 11px; text-transform: capitalize;">
                ${grievance.severity}
              </span>
            </div>
            <p style="font-size: 12px; color: #475569; margin-bottom: 8px; line-height: 1.4;">
              ${grievance.complaint_text.substring(0, 150)}${grievance.complaint_text.length > 150 ? '...' : ''}
            </p>
            <div style="font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 8px;">
              <p><strong>District:</strong> ${grievance.district}</p>
              <p><strong>Ward:</strong> ${grievance.ward || 'N/A'}</p>
              <p><strong>Days Pending:</strong> ${grievance.days_pending}</p>
              <p><strong>Vulnerability:</strong> <span style="text-transform: capitalize;">${grievance.vulnerability_level}</span></p>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, {
          maxWidth: 300,
          className: 'custom-popup',
        });

        markerClusterGroup.addLayer(marker);
      });

      map.addLayer(markerClusterGroup);

      // Clear existing systemic markers
      systemicMarkersRef.current.forEach((marker) => map.removeLayer(marker));
      systemicMarkersRef.current = [];

      // Add systemic issue markers
      systemicIssues.forEach((issue) => {
        const priorityColor = 
          issue.priority_score >= 8 ? '#dc2626' :
          issue.priority_score >= 6 ? '#ea580c' : '#f59e0b';

        const systemicIcon = L.divIcon({
          html: `<div style="background-color: ${priorityColor}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.4); position: relative;">
            <div style="position: absolute; top: -8px; right: -8px; background: white; border-radius: 50%; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; color: #1e293b; border: 1px solid #e2e8f0;">
              !
            </div>
          </div>`,
          className: '',
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });

        const systemicMarker = L.marker(
          [issue.coordinates.lat, issue.coordinates.lng],
          { icon: systemicIcon }
        );

        const systemicPopupContent = `
          <div style="min-width: 250px;">
            <h3 style="font-weight: bold; margin-bottom: 8px; color: #dc2626; font-size: 14px;">
              ⚠ Systemic Issue
            </h3>
            <div style="margin-bottom: 8px;">
              <span style="display: inline-block; padding: 2px 8px; background-color: #fee2e2; border-radius: 4px; font-size: 11px; text-transform: capitalize; font-weight: 600;">
                ${issue.issue_category.replace('_', ' ')}
              </span>
            </div>
            <div style="font-size: 12px; color: #475569; margin-bottom: 8px;">
              <p style="margin: 4px 0;"><strong>District:</strong> ${issue.district}</p>
              <p style="margin: 4px 0;"><strong>Total Complaints:</strong> ${issue.total_complaints}</p>
              <p style="margin: 4px 0;"><strong>Priority Score:</strong> ${issue.priority_score.toFixed(1)}</p>
              <p style="margin: 4px 0;"><strong>Status:</strong> <span style="color: ${issue.status === 'ACTIVE' ? '#dc2626' : '#10b981'};">${issue.status}</span></p>
            </div>
            <a href="/issue/${issue.id}" style="display: block; text-align: center; padding: 6px 12px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px; font-size: 12px; margin-top: 8px;">
              View Details →
            </a>
          </div>
        `;

        systemicMarker.bindPopup(systemicPopupContent, {
          maxWidth: 300,
          className: 'custom-popup',
        });

        systemicMarker.addTo(map);
        systemicMarkersRef.current.push(systemicMarker);
      });

      // Fit bounds
      if (grievances.length > 0 || systemicIssues.length > 0) {
        const allPoints: [number, number][] = [
          ...grievances.map(g => [g.coordinates.lat, g.coordinates.lng] as [number, number]),
          ...systemicIssues.map(i => [i.coordinates.lat, i.coordinates.lng] as [number, number]),
        ];
        
        if (allPoints.length > 0) {
          const bounds = L.latLngBounds(allPoints);
          map.fitBounds(bounds, { padding: [50, 50] });
        }
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      initMap();
    }, 100);

    return () => {
      clearTimeout(timer);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [grievances, systemicIssues]);

  return (
    <div>
      <div
        ref={mapContainerRef}
        className="h-[600px] w-full rounded-lg border border-slate-200 shadow-sm"
      />
      <style jsx global>{`
        .marker-cluster-small {
          background-color: rgba(59, 130, 246, 0.6);
        }
        .marker-cluster-small div {
          background-color: rgba(59, 130, 246, 0.8);
        }
        .marker-cluster-medium {
          background-color: rgba(139, 92, 246, 0.6);
        }
        .marker-cluster-medium div {
          background-color: rgba(139, 92, 246, 0.8);
        }
        .marker-cluster-large {
          background-color: rgba(236, 72, 153, 0.6);
        }
        .marker-cluster-large div {
          background-color: rgba(236, 72, 153, 0.8);
        }
        .marker-cluster div {
          width: 30px;
          height: 30px;
          margin-left: 5px;
          margin-top: 5px;
          text-align: center;
          border-radius: 50%;
          font-weight: bold;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 8px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        .custom-popup .leaflet-popup-content {
          margin: 12px;
        }
        .leaflet-container {
          font-family: inherit;
        }
      `}</style>
    </div>
  );
}