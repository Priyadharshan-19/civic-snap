'use client';

import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import { X, Download, MapPin, Clock, Loader2 } from 'lucide-react';
import { getDaysIgnored } from '@/lib/utils';
import type { Issue } from '@/types';

interface CalloutCardModalProps {
  issue: Issue;
  isOpen: boolean;
  onClose: () => void;
}

export default function CalloutCardModal({
  issue,
  isOpen,
  onClose,
}: CalloutCardModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const daysIgnored = getDaysIgnored(issue.created_at, issue.status);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `civic-snap-${issue.id}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export card:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            className="w-full max-w-sm overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold tracking-tight text-[#0F172A]">
                Public Callout Card
              </h3>
              <button
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Exportable Card Graphic */}
            <div
              ref={cardRef}
              className="overflow-hidden rounded-2xl bg-[#0F172A] p-3.5 text-white"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-extrabold tracking-tight">
                  Civic Snap
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  <Clock className="h-3 w-3" />
                  Ignored {daysIgnored} days
                </span>
              </div>

              <div className="relative h-48 w-full overflow-hidden rounded-xl bg-slate-800">
                <img
                  src={issue.photo_url}
                  alt={issue.title}
                  crossOrigin="anonymous"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  {issue.category} · {issue.ward}
                </p>
                <h4 className="mt-0.5 text-base font-extrabold leading-snug">
                  {issue.title}
                </h4>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-300">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {issue.address}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 text-[10px] text-slate-300">
                <span>{issue.upvotes_count} citizens echoed &ldquo;Me Too!&rdquo;</span>
                <span className="font-bold text-white">#FixOurStreets</span>
              </div>
            </div>

            <button
              onClick={handleDownload}
              disabled={downloading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F172A] py-3.5 text-xs font-bold text-white shadow-sm active:scale-95"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {downloading ? 'Generating PNG...' : 'Download for WhatsApp / Instagram'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}