'use client';

import { CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { IssueStatus } from '@/types';

const STEPS: { key: IssueStatus; label: string; desc: string }[] = [
  { key: 'reported', label: 'Reported', desc: 'Photo pinned & logged on live map' },
  { key: 'escalated', label: 'Escalated', desc: 'Flagged for ward authority attention' },
  { key: 'in_progress', label: 'In Progress', desc: 'Repair team assigned to inspect' },
  { key: 'fixed', label: 'Fixed', desc: 'Verified with After photo proof' },
];

export default function StatusTimeline({ status }: { status: IssueStatus }) {
  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
      <h3 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Status Tracker
      </h3>
      <div className="space-y-4">
        {STEPS.map((step, idx) => {
          const isCompleted = idx <= currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <div key={step.key} className="relative flex gap-3">
              {idx < STEPS.length - 1 && (
                <span
                  className={cn(
                    'absolute left-[9px] top-6 h-full w-0.5',
                    idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                  )}
                />
              )}
              <div className="relative z-10 mt-0.5 shrink-0 bg-white">
                {isCompleted ? (
                  <CheckCircle2
                    className={cn(
                      'h-5 w-5',
                      status === 'fixed' || idx < currentIdx
                        ? 'fill-emerald-500 text-white'
                        : 'fill-[#0F172A] text-white'
                    )}
                  />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300" />
                )}
              </div>
              <div>
                <p
                  className={cn(
                    'text-xs font-bold',
                    isCompleted ? 'text-[#0F172A]' : 'text-slate-400'
                  )}
                >
                  {step.label}
                  {isCurrent && status !== 'fixed' && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase text-slate-600">
                      Current
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-slate-500">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}