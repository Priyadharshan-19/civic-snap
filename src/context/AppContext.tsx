'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  MapPin,
  Sparkles,
  Copy,
  Mail,
  Share2,
  Check,
  ShieldAlert,
  Loader2,
  Upload,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { recordStreakAction } from '@/lib/streak';
import { cn } from '@/lib/utils';
import type { Issue, IssueCategory, Severity } from '@/types';

const CATEGORIES: IssueCategory[] = [
  'Pothole',
  'Broken Streetlight',
  'Overflowing Garbage',
  'Open Drain',
  'Water Leak',
  'Fallen Wire',
  'Other',
];

export default function ReportPage() {
  const router = useRouter();
  const { language, t, setIssues } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 11.0168,
    lng: 76.9558,
  });
  const [address, setAddress] = useState('Gandhipuram, Coimbatore, Tamil Nadu');
  const [locating, setLocating] = useState(true);

  const [analyzing, setAnalyzing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Pothole');
  const [severity, setSeverity] = useState<Severity>('urgent');
  const [complaintDraft, setComplaintDraft] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Auto-capture GPS coordinates
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setAddress(
          `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E · Coimbatore`
        );
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, []);

  const runAiAnalysis = async (dataUrl: string, mimeType: string) => {
    setAnalyzing(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType,
          language,
          address,
        }),
      });
      const data = await res.json();
      setTitle(data.title || 'Street issue reported');
      setDescription(data.description || 'Visible civic issue reported.');
      setCategory(data.category || 'Other');
      setSeverity(data.severity === 'urgent' ? 'urgent' : 'attention');
      setComplaintDraft(data.complaint_draft || '');
    } catch {
      setTitle('Street issue reported');
      setComplaintDraft(
        `Respected Ward Officer, kindly inspect and resolve this issue at ${address}.`
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPhotoPreview(result);
      runAiAnalysis(result, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = async () => {
    if (!complaintDraft) return;
    await navigator.clipboard.writeText(complaintDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Civic Issue Report: ${title || category}`);
    const body = encodeURIComponent(complaintDraft);
    window.location.href = `mailto:grievance@ccmc.gov.in?subject=${subject}&body=${body}`;
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Civic Snap: ${title}`,
          text: `${title}\nLocation: ${address}\n\n${complaintDraft}`,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      handleCopy();
    }
  };

  const handleSubmit = async () => {
    if (!photoPreview || !title.trim()) return;
    setSubmitting(true);

    try {
      let publicPhotoUrl = photoPreview;

      if (isSupabaseConfigured && supabase && photoFile) {
        const ext = photoFile.name.split('.').pop() || 'jpg';
        const fileName = `report-${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('issue-photos')
          .upload(fileName, photoFile, { upsert: true });

        if (!uploadErr) {
          const { data: urlData } = supabase.storage
            .from('issue-photos')
            .getPublicUrl(fileName);
          if (urlData?.publicUrl) {
            publicPhotoUrl = urlData.publicUrl;
          }
        }

        const { data: inserted, error: insertErr } = await supabase
          .from('issues')
          .insert({
            title: title.trim(),
            description: description.trim() || 'Reported via Civic Snap.',
            category,
            severity,
            status: 'reported',
            photo_url: publicPhotoUrl,
            latitude: coords.lat,
            longitude: coords.lng,
            ward: 'RS Puram',
            address,
            complaint_draft: complaintDraft,
            is_anonymous: isAnonymous,
            reporter_name: isAnonymous ? 'Anonymous' : 'Civic Citizen',
            upvotes_count: 1,
          })
          .select()
          .single();

        if (!insertErr && inserted) {
          setIssues((prev) => [inserted as Issue, ...prev]);
        }
      } else {
        const localIssue: Issue = {
          id: `local-${Date.now()}`,
          title: title.trim(),
          description: description.trim() || 'Reported via Civic Snap.',
          category,
          severity,
          status: 'reported',
          photo_url: publicPhotoUrl,
          after_photo_url: null,
          latitude: coords.lat,
          longitude: coords.lng,
          ward: 'RS Puram',
          address,
          complaint_draft: complaintDraft,
          is_anonymous: isAnonymous,
          reporter_name: isAnonymous ? 'Anonymous' : 'Civic Citizen',
          upvotes_count: 1,
          created_at: new Date().toISOString(),
        };
        setIssues((prev) => [localIssue, ...prev]);
      }

      if (typeof window !== 'undefined') {
        const prevCount = Number(localStorage.getItem('civic_snap_my_reports') || '1');
        localStorage.setItem('civic_snap_my_reports', String(prevCount + 1));
      }

      recordStreakAction();
      setSubmitted(true);
      setTimeout(() => {
        router.push('/');
      }, 1400);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 pb-10 pt-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A]">
            Report Issue
          </h1>
          <p className="text-xs font-medium text-slate-500">
            Snap once. AI tags & drafts automatically.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 shadow-xs">
          <MapPin className="h-3.5 w-3.5 text-emerald-500" />
          {locating ? 'Locating...' : 'GPS Ready'}
        </div>
      </div>

      {/* Camera Capture / Preview Card */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      <div
        onClick={() => fileInputRef.current?.click()}
        className="relative mb-4 flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-slate-300 bg-white shadow-sm transition hover:border-slate-400"
      >
        {photoPreview ? (
          <>
            <img
              src={photoPreview}
              alt="Street issue preview"
              className="h-60 w-full object-cover"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A]/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md"
            >
              <Upload className="h-3.5 w-3.5" />
              Retake
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F172A] text-white shadow-md">
              <Camera className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-[#0F172A]">
              Tap to Snap Street Issue
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Opens rear camera or lets you upload a photo
            </p>
          </div>
        )}
      </div>

      {/* AI Analysis Shimmer */}
      <AnimatePresence>
        {analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs"
          >
            <Loader2 className="h-4 w-4 animate-spin text-[#0F172A]" />
            <span className="text-xs font-semibold text-[#0F172A]">
              Gemini AI is tagging issue & drafting complaint...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Details */}
      <div className="space-y-4">
        {/* GPS Location Field */}
        <div className="rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs">
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <MapPin className="h-3 w-3" />
            Pinned Location
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full text-sm font-semibold text-[#0F172A] focus:outline-none"
          />
        </div>

        {/* Title */}
        <div className="rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs">
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Sparkles className="h-3 w-3" />
            Issue Title
          </label>
          <input
            type="text"
            placeholder="e.g. Deep pothole near bus stop"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-sm font-semibold text-[#0F172A] placeholder:text-slate-300 focus:outline-none"
          />
        </div>

        {/* Category Pills */}
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Category
          </p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-all',
                  category === cat
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'border border-slate-200/80 bg-white text-slate-600'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Severity Switch */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setSeverity('urgent')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-2xl border py-3 text-xs font-bold transition-all',
              severity === 'urgent'
                ? 'border-red-200 bg-red-50 text-red-600'
                : 'border-slate-200/80 bg-white text-slate-500'
            )}
          >
            <ShieldAlert className="h-4 w-4" />
            Urgent / Dangerous
          </button>
          <button
            type="button"
            onClick={() => setSeverity('attention')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-2xl border py-3 text-xs font-bold transition-all',
              severity === 'attention'
                ? 'border-amber-200 bg-amber-50 text-amber-700'
                : 'border-slate-200/80 bg-white text-slate-500'
            )}
          >
            Needs Attention
          </button>
        </div>

        {/* Editable Complaint Draft */}
        <div className="rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              AI Complaint Draft
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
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
              <button
                type="button"
                onClick={handleEmail}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
              >
                <Mail className="h-3 w-3" />
                Email
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
              >
                <Share2 className="h-3 w-3" />
                Share
              </button>
            </div>
          </div>
          <textarea
            rows={4}
            value={complaintDraft}
            onChange={(e) => setComplaintDraft(e.target.value)}
            placeholder="Formal complaint draft will appear here after snapping a photo..."
            className="w-full resize-none text-xs leading-relaxed text-slate-700 placeholder:text-slate-300 focus:outline-none"
          />
        </div>

        {/* Anonymous Toggle */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white px-4 py-3.5 shadow-xs">
          <div>
            <p className="text-sm font-bold text-[#0F172A]">
              {t('anonymousToggle')}
            </p>
            <p className="text-[11px] text-slate-500">
              Hide your name from public pins & callout cards
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isAnonymous}
            onClick={() => setIsAnonymous(!isAnonymous)}
            className={cn(
              'relative h-7 w-12 rounded-full transition-colors',
              isAnonymous ? 'bg-[#0F172A]' : 'bg-slate-200'
            )}
          >
            <span
              className={cn(
                'block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                isAnonymous ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>

        {/* Submit Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          disabled={!photoPreview || !title.trim() || submitting || submitted}
          onClick={handleSubmit}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-white shadow-lg transition-all',
            submitted
              ? 'bg-emerald-600'
              : !photoPreview || !title.trim()
              ? 'cursor-not-allowed bg-slate-300'
              : 'bg-[#0F172A] hover:bg-slate-800'
          )}
        >
          {submitted ? (
            <>
              <Check className="h-5 w-5" />
              Pinned to Live Map!
            </>
          ) : submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Submitting...
            </>
          ) : (
            t('submitReport')
          )}
        </motion.button>
      </div>
    </div>
  );
}