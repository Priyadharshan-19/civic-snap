\'use client';

import { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import IssueCard from '@/components/issue/IssueCard';
import FilterPills, { type FilterOption } from '@/components/ui/FilterPills';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { getDaysIgnored } from '@/lib/utils';

export default function FeedPage() {
  const { issues, loadingIssues, t } = useApp();
  const [sortBy, setSortBy] = useState<'upvotes' | 'ignored' | 'newest'>('upvotes');
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const areaOptions: FilterOption[] = [
    { value: 'all', label: t('filterAll') },
    { value: 'urgent', label: t('filterUrgent'), dotColor: '#EF4444' },
    { value: 'my_ward', label: t('filterMyWard'), dotColor: '#F59E0B' },
    { value: 'fixed', label: t('filterFixed'), dotColor: '#10B981' },
  ];

  const sortOptions: { value: 'upvotes' | 'ignored' | 'newest'; label: string }[] = [
    { value: 'upvotes', label: 'Most Upvoted' },
    { value: 'ignored', label: 'Days Ignored' },
    { value: 'newest', label: 'Newest' },
  ];

  const displayedIssues = useMemo(() => {
    const filtered = issues.filter((item) => {
      if (areaFilter === 'urgent') {
        return item.severity === 'urgent' && item.status !== 'fixed';
      }
      if (areaFilter === 'my_ward') {
        return item.ward.toLowerCase().includes('rs puram');
      }
      if (areaFilter === 'fixed') {
        return item.status === 'fixed';
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'upvotes') return b.upvotes_count - a.upvotes_count;
      if (sortBy === 'ignored' && mounted) {
        return (
          getDaysIgnored(b.created_at, b.status) -
          getDaysIgnored(a.created_at, a.status)
        );
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [issues, areaFilter, sortBy, mounted]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 pb-8 pt-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A]">
            Priority Feed
          </h1>
          <p className="text-xs font-medium text-slate-500">
            Upvote issues so they get fixed faster
          </p>
        </div>
        <span className="rounded-full border border-slate-200/80 bg-white px-3 py-1 text-[11px] font-bold text-slate-600 shadow-xs">
          {displayedIssues.length} issues
        </span>
      </div>

      {/* Area Filters */}
      <FilterPills
        options={areaOptions}
        selected={areaFilter}
        onSelect={setAreaFilter}
        className="mb-3"
      />

      {/* Sort Tabs */}
      <div className="mb-4 flex items-center gap-1 rounded-xl bg-slate-200/70 p-1">
        {sortOptions.map((opt) => {
          const active = sortBy === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => setSortBy(opt.value)}
              className={`flex-1 rounded-lg py-1.5 text-[11px] font-bold transition-all ${
                active
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Feed List */}
      <div className="space-y-3">
        {loadingIssues || !mounted ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : displayedIssues.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="text-sm font-bold text-[#0F172A]">No issues found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try switching filters or snap a new issue in this area.
            </p>
          </div>
        ) : (
          displayedIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))
        )}
      </div>
    </div>
  );
}