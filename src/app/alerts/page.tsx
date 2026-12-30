'use client';

import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatRelativeDate, getStatusLabel } from '@/lib/utils';

export default function AlertsPage() {
  const { issues } = useApp();

  const sortedAlerts = [...issues].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 pb-8 pt-5">
      <div className="mb-4">
        <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A]">
          Alerts & Updates
        </h1>
        <p className="text-xs font-medium text-slate-500">
          Nearby hazards and status changes across Coimbatore
        </p>
      </div>

      <div className="space-y-2.5">
        {sortedAlerts.map((issue) => {
          const isFixed = issue.status === 'fixed';
          const isUrgent = issue.severity === 'urgent' && !isFixed;

          return (
            <Link
              key={issue.id}
              href={`/issue/${issue.id}`}
              className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs transition hover:border-slate-300"
            >
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isFixed
                    ? 'bg-emerald-50 text-emerald-600'
                    : isUrgent
                    ? 'bg-red-50 text-red-600'
                    : 'bg-amber-50 text-amber-600'
                }`}
              >
                {isFixed ? (
                  <CheckCircle2 className="h-4.5 w-4.5" />
                ) : isUrgent ? (
                  <AlertTriangle className="h-4.5 w-4.5" />
                ) : (
                  <Clock className="h-4.5 w-4.5" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {issue.ward} · {getStatusLabel(issue.status)}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    {formatRelativeDate(issue.created_at)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm font-bold text-[#0F172A]">
                  {issue.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                  {issue.address}
                </p>
              </div>

              <ChevronRight className="mt-3 h-4 w-4 shrink-0 text-slate-300" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}