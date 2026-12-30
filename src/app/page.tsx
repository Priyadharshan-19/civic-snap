'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import SafetyBanner from '@/components/layout/SafetyBanner';
import FilterPills, { type FilterOption } from '@/components/ui/FilterPills';
import PinBottomSheet from '@/components/map/PinBottomSheet';
import type { Issue } from '@/types';

// Leaflet must be loaded client-side only for Next.js / Vercel
const CivicMap = dynamic(() => import('@/components/map/CivicMap'), {
  ssr: false,
  loading: () => (
    <div className="skeleton-shimmer flex h-full w-full items-center justify-center bg-slate-100">
      <p className="text-xs font-semibold text-slate-400">Loading live map...</p>
    </div>
  ),
});

export default function HomePage() {
  const { issues, t } = useApp();
  const [filter, setFilter] = useState<string>('all');
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  const filterOptions: FilterOption[] = [
    { value: 'all', label: t('filterAll') },
    { value: 'urgent', label: t('filterUrgent'), dotColor: '#EF4444' },
    { value: 'my_ward', label: t('filterMyWard'), dotColor: '#F59E0B' },
    { value: 'fixed', label: t('filterFixed'), dotColor: '#10B981' },
  ];

  const filteredIssues = useMemo(() => {
    switch (filter) {
      case 'urgent':
        return issues.filter((i) => i.severity === 'urgent' && i.status !== 'fixed');
      case 'my_ward':
        return issues.filter((i) => i.ward.toLowerCase().includes('rs puram'));
      case 'fixed':
        return issues.filter((i) => i.status === 'fixed');
      default:
        return issues;
    }
  }, [issues, filter]);

  const topUrgentIssue = useMemo(
    () =>
      issues.find((i) => i.severity === 'urgent' && i.status !== 'fixed') || null,
    [issues]
  );

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Full-Screen Interactive Map */}
      <div className="absolute inset-0">
        <CivicMap
          issues={filteredIssues}
          selectedIssue={selectedIssue}
          onSelectIssue={setSelectedIssue}
        />
      </div>

      {/* Floating Top Overlay */}
      <div className="pointer-events-none fixed left-1/2 top-4 z-30 flex w-[calc(100%-24px)] max-w-[424px] -translate-x-1/2 flex-col gap-2.5">
        <div className="pointer-events-auto flex items-center justify-between">
          <div className="rounded-full border border-white/70 bg-white/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
            <h1 className="text-sm font-extrabold tracking-tight text-[#0F172A]">
              {t('appName')}
            </h1>
          </div>
          <div className="rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[11px] font-bold text-slate-600 shadow-sm backdrop-blur-md">
            {filteredIssues.length} pins live
          </div>
        </div>

        <div className="pointer-events-auto">
          <SafetyBanner urgentIssue={topUrgentIssue} />
        </div>

        <div className="pointer-events-auto">
          <FilterPills
            options={filterOptions}
            selected={filter}
            onSelect={(val) => {
              setFilter(val);
              setSelectedIssue(null);
            }}
          />
        </div>
      </div>

      {/* Slide-Up Pin Preview Sheet */}
      <PinBottomSheet
        issue={selectedIssue}
        onClose={() => setSelectedIssue(null)}
      />
    </div>
  );
}