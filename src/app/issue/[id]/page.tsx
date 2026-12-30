'use client';

import { Suspense, use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ThumbsUp,
  MapPin,
  Clock,
  Camera,
  Megaphone,
  Copy,
  Mail,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import StatusTimeline from '@/components/issue/StatusTimeline';
import BeforeAfterSlider from '@/components/issue/BeforeAfterSlider';
import CalloutCardModal from '@/components/issue/CalloutCardModal';
import { cn, getDaysIgnored } from '@/lib/utils';

function IssueDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { issues, setIssues, upvotedIds, toggleUpvote, t } = useApp();
  const afterInputRef = useRef<HTMLInputElement>(null);

  const issue = issues.find((i) => i.id === id);
  const [showCallout, setShowCallout] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploadingAfter, setUploadingAfter] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!issue) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center">
        <p className="text-sm font-bold text-[#0F172A]">Issue not found</p>
        <Link
          href="/feed"
          className="mt-3 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white"
        >
          Back to Feed
        </Link>
      </div>
    );
  }

  const isUpvoted = upvotedIds.includes(issue.id);
  const daysIgnored = mounted
    ? getDaysIgnored(issue.created_at, issue.status)
    : 0;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(issue.complaint_draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAfterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAfter(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      let afterUrl = reader.result as string;

      if (isSupabaseConfigured && supabase) {
        const ext = file.name.split('.').pop() || 'jpg';
        const fileName = `after-${issue.id}-${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('issue-photos')
          .upload(fileName, file, { upsert: true });

        if (!uploadErr) {
          const { data: urlData } = supabase.storage
            .from('issue-photos')
            .getPublicUrl(fileName);
          if (urlData?.publicUrl) afterUrl = urlData.publicUrl;
        }

        await supabase
          .from('issues')
          .update({ status: 'fixed', after_photo_url: afterUrl })
          .eq('id', issue.id);
      }

      setIssues((prev) =>
        prev.map((item) =>
          item.id === issue.id
            ? { ...item, status: 'fixed', after_photo_url: afterUrl }
            : item
        )
      );
      setUploadingAfter(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 pb-10 pt-4">
      {/* Top Bar */}
      <div className="mb-3 flex items-center justify-between">
        <Link
          href="/feed"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 bg-white text-[#0F172A] shadow-xs"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider',
            issue.status === 'fixed'
              ? 'bg-emerald-50 text-emerald-700'
              : issue.severity === 'urgent'
              ? 'bg-red-50 text-red-600'
              : 'bg-amber-50 text-amber-700'
          )}
        >
          {issue.status === 'fixed'
            ? 'Verified Fixed'
            : issue.severity === 'urgent'
            ? 'Urgent Hazard'
            : 'Needs Attention'}
        </span>
      </div>

      {/* Hero Photo or Before/After Slider */}
      <div className="mb-4">
        {issue.after_photo_url ? (
          <BeforeAfterSlider
            beforeUrl={issue.photo_url}
            afterUrl={issue.after_photo_url}
          />
        ) : (
          <div className="overflow-hidden rounded-3xl bg-slate-200 shadow-sm">
            <img
              src={issue.photo_url}
              alt={issue.title}
              className="h-64 w-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Title & Metadata */}
      <div className="mb-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {issue.category} · {issue.ward}
        </p>
        <h1 className="mt-1 text-xl font-extrabold leading-snug tracking-tight text-[#0F172A]">
          {issue.title}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          {issue.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 border border-slate-200/70">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {issue.address}
          </span>
          {issue.status === 'fixed' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Fixed & Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              {daysIgnored} {t('daysIgnored')}
            </span>
          )}
        </div>
      </div>

      {/* Primary Action Row */}
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => toggleUpvote(issue.id)}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-bold transition-colors',
            isUpvoted
              ? 'bg-red-50 text-red-600 ring-1 ring-red-200'
              : 'bg-white border border-slate-200/80 text-[#0F172A]'
          )}
        >
          <ThumbsUp className={cn('h-4 w-4', isUpvoted && 'fill-red-600')} />
          {t('meToo')} ({issue.upvotes_count})
        </motion.button>

        {issue.status !== 'fixed' ? (
          <button
            onClick={() => setShowCallout(true)}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#0F172A] py-3 text-xs font-bold text-white shadow-sm active:scale-95"
          >
            <Megaphone className="h-4 w-4" />
            {t('calloutCard')}
          </button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-50 py-3 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Resolved
          </div>
        )}
      </div>

      {/* Mark Fixed / Upload After Photo */}
      {issue.status !== 'fixed' && (
        <>
          <input
            ref={afterInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleAfterUpload}
            className="hidden"
          />
          <button
            onClick={() => afterInputRef.current?.click()}
            disabled={uploadingAfter}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-emerald-400 bg-emerald-50/60 py-3.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
          >
            <Camera className="h-4 w-4" />
            {uploadingAfter
              ? 'Uploading After photo...'
              : 'Mark Fixed & Upload After Photo Proof'}
          </button>
        </>
      )}

      {/* Status Timeline */}
      <div className="mb-4">
        <StatusTimeline status={issue.status} />
      </div>

      {/* Formal Complaint Box */}
      <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Official Complaint Draft
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
            >
              {copied ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <a
              href={`mailto:grievance@ccmc.gov.in?subject=${encodeURIComponent(
                issue.title
              )}&body=${encodeURIComponent(issue.complaint_draft)}`}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
            >
              <Mail className="h-3 w-3" />
              Email
            </a>
          </div>
        </div>
        <p className="whitespace-pre-line text-xs leading-relaxed text-slate-600">
          {issue.complaint_draft}
        </p>
      </div>

      {/* Public Callout Card Modal */}
      <CalloutCardModal
        issue={issue}
        isOpen={showCallout}
        onClose={() => setShowCallout(false)}
      />
    </div>
  );
}

export default function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] px-4 pt-6">
          <div className="skeleton-shimmer h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <IssueDetailContent params={params} />
    </Suspense>
  );
}