'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Issue } from '@/types';

interface SafetyBannerProps {
  urgentIssue?: Issue | null;
}

export default function SafetyBanner({ urgentIssue }: SafetyBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (!urgentIssue || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        className="flex items-center justify-between gap-2.5 rounded-2xl border border-red-200/80 bg-white/92 px-3.5 py-2.5 shadow-sm backdrop-blur-md"
      >
        <Link
          href={`/issue/${urgentIssue.id}`}
          className="flex min-w-0 flex-1 items-center gap-2.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertTriangle className="h-4 w-4 stroke-[2.2]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-red-600">
              Safety Alert · {urgentIssue.ward}
            </p>
            <p className="truncate text-xs font-semibold text-[#0F172A]">
              {urgentIssue.title}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
        </Link>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss safety alert"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}