'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ThumbsUp, MapPin, Clock, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn, getDaysIgnored, getStatusLabel } from '@/lib/utils';
import type { Issue } from '@/types';

interface PinBottomSheetProps {
  issue: Issue | null;
  onClose: () => void;
}

export default function PinBottomSheet({ issue, onClose }: PinBottomSheetProps) {
  const { upvotedIds, toggleUpvote, t } = useApp();

  const isUpvoted = issue ? upvotedIds.includes(issue.id) : false;
  const daysIgnored = issue ? getDaysIgnored(issue.created_at, issue.status) : 0;

  return (
    <AnimatePresence>
      {issue && (
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="fixed bottom-24 left-1/2 z-40 w-[calc(100%-24px)] max-w-[424px] -translate-x-1/2"
        >
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-3.5 shadow-[0_12px_40px_rgba(15,23,42,0.18)] backdrop-blur-md">
            <div className="flex gap-3">
              {/* Thumbnail */}
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={issue.photo_url}
                  alt={issue.title}
                  className="h-full w-full object-cover"
                />
                <span
                  className={cn(
                    'absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm',
                    issue.status === 'fixed'
                      ? 'bg-emerald-500'
                      : issue.severity === 'urgent'
                      ? 'bg-red-500'
                      : 'bg-amber-500'
                  )}
                >
                  {issue.status === 'fixed'
                    ? 'Fixed'
                    : issue.severity === 'urgent'
                    ? 'Urgent'
                    : 'Alert'}
                </span>
              </div>

              {/* Content */}
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 text-sm font-bold leading-snug tracking-tight text-[#0F172A]">
                      {issue.title}
                    </h3>
                    <button
                      onClick={onClose}
                      aria-label="Close preview"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="truncate">{issue.address}</span>
                  </div>
                </div>

                {/* Status / Days Ignored Pill */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {issue.status === 'fixed' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified Fixed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700">
                      <Clock className="h-3 w-3 text-slate-500" />
                      {daysIgnored === 0
                        ? 'Reported today'
                        : `${daysIgnored} ${t('daysIgnored')}`}
                    </span>
                  )}
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    {getStatusLabel(issue.status)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-3 flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => toggleUpvote(issue.id)}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors',
                  isUpvoted
                    ? 'bg-red-50 text-red-600 ring-1 ring-red-200'
                    : 'bg-slate-100 text-[#0F172A] hover:bg-slate-200'
                )}
              >
                <ThumbsUp className={cn('h-3.5 w-3.5', isUpvoted && 'fill-red-600')} />
                {t('meToo')} ({issue.upvotes_count})
              </motion.button>

              <Link
                href={`/issue/${issue.id}`}
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#0F172A] py-2.5 text-xs font-bold text-white shadow-sm transition-transform active:scale-95"
              >
                {t('viewDetails')}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}