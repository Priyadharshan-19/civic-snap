'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ThumbsUp, MapPin, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn, getDaysIgnored, getStatusLabel } from '@/lib/utils';
import type { Issue } from '@/types';

interface IssueCardProps {
  issue: Issue;
}

export default function IssueCard({ issue }: IssueCardProps) {
  const { upvotedIds, toggleUpvote, t } = useApp();
  const isUpvoted = upvotedIds.includes(issue.id);
  const daysIgnored = getDaysIgnored(issue.created_at, issue.status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs transition-shadow hover:shadow-sm"
    >
      <Link href={`/issue/${issue.id}`} className="flex gap-3">
        {/* Thumbnail */}
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          <img
            src={issue.photo_url}
            alt={issue.title}
            className="h-full w-full object-cover"
          />
          <span
            className={cn(
              'absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-xs',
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

        {/* Info */}
        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {issue.category} · {issue.ward}
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
            </div>
            <h3 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug tracking-tight text-[#0F172A]">
              {issue.title}
            </h3>
            <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
              <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{issue.address}</span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {issue.status === 'fixed' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                Verified Fixed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                <Clock className="h-3 w-3 text-slate-500" />
                {daysIgnored === 0
                  ? 'Today'
                  : `${daysIgnored} ${t('daysIgnored')}`}
              </span>
            )}
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              {getStatusLabel(issue.status)}
            </span>
          </div>
        </div>
      </Link>

      {/* Bottom Action Strip */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
        <span className="text-[11px] font-medium text-slate-400">
          By {issue.is_anonymous ? 'Anonymous' : issue.reporter_name}
        </span>

        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={() => toggleUpvote(issue.id)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors',
            isUpvoted
              ? 'bg-red-50 text-red-600 ring-1 ring-red-200'
              : 'bg-slate-100 text-[#0F172A] hover:bg-slate-200'
          )}
        >
          <ThumbsUp className={cn('h-3.5 w-3.5', isUpvoted && 'fill-red-600')} />
          {t('meToo')} · {issue.upvotes_count}
        </motion.button>
      </div>
    </motion.div>
  );
}