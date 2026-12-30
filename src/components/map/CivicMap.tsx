'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { createIssuePinIcon } from '@/components/map/IssuePin';
import type { Issue } from '@/types';

interface CivicMapProps {
  issues: Issue[];
  selectedIssue: Issue | null;
  onSelectIssue: (issue: Issue | null) => void;
}

function MapClickReset({ onReset }: { onReset: () => void }) {
  useMapEvents({
    click: () => onReset(),
  });
  return null;
}

export default function CivicMap({
  issues,
  selectedIssue,
  onSelectIssue,
}: CivicMapProps) {
  const [mounted, setMounted] = useState(false);
  const defaultCenter: [number, number] = [11.012, 76.962];

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="skeleton-shimmer flex h-full w-full items-center justify-center bg-slate-100">
        <p className="text-xs font-semibold text-slate-400">Loading live map...</p>
      </div>
    );
  }

  return (
    <MapContainer
      key="civic-snap-leaflet-map"
      center={defaultCenter}
      zoom={13}
      zoomControl={false}
      style={{ height: '100%', width: '100%' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />

      <MapClickReset onReset={() => onSelectIssue(null)} />

      {issues.map((issue) => (
        <Marker
          key={issue.id}
          position={[issue.latitude, issue.longitude]}
          icon={createIssuePinIcon(issue, selectedIssue?.id === issue.id)}
          eventHandlers={{
            click: () => onSelectIssue(issue),
          }}
        />
      ))}
    </MapContainer>
  );
}