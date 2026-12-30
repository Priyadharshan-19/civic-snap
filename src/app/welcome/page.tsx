'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Camera,
  MapPin,
  Sparkles,
  Megaphone,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Globe,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function LandingPage() {
  const { issues, t } = useApp();

  const urgentCount = issues.filter(
    (i) => i.severity === 'urgent' && i.status !== 'fixed'
  ).length;
  const fixedCount = issues.filter((i) => i.status === 'fixed').length;
  const totalUpvotes = issues.reduce((sum, i) => sum + i.upvotes_count, 0);

  const features = [
    {
      icon: Camera,
      title: '10-Second Snap',
      desc: 'Open camera, snap the hazard, and GPS pins the exact street corner automatically.',
      color: 'bg-slate-900 text-white',
    },
    {
      icon: Sparkles,
      title: 'AI Auto-Draft',
      desc: 'Gemini Vision tags urgency and writes a formal complaint in English or Tamil.',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: Megaphone,
      title: 'Community Proof',
      desc: 'Upvote hotspots, export callout cards, and upload Before & After repair sliders.',
      color: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-5 pb-28 pt-6">
      {/* Top Brand Bar */}
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-sm">
            <MapPin className="h-4.5 w-4.5" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-[#0F172A]">
            {t('appName')}
          </span>
        </div>

        <Link
          href="/"
          className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F172A] shadow-xs transition hover:bg-slate-50"
        >
          Open Map
        </Link>
      </header>

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-8"
      >
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Live across Coimbatore
        </div>

        <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A]">
          Snap the problem.
          <br />
          Pin the proof.
          <br />
          <span className="text-slate-400">Fix the street.</span>
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          Report potholes, broken streetlights, open drains, and overflowing garbage in
          under 10 seconds. AI drafts the formal complaint—your community drives the fix.
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/report"
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0F172A] py-4 text-sm font-bold text-white shadow-[0_10px_25px_rgba(15,23,42,0.22)] transition active:scale-95"
          >
            <Camera className="h-4.5 w-4.5" />
            Snap an Issue Now
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-3.5 text-sm font-bold text-[#0F172A] shadow-xs transition hover:bg-slate-50 active:scale-95 sm:px-5"
          >
            Explore Live Map
          </Link>
        </div>
      </motion.section>

      {/* Live Impact Stats Strip */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="mb-8 grid grid-cols-3 gap-2.5"
      >
        <div className="rounded-2xl border border-slate-200/70 bg-white p-3.5 text-center shadow-xs">
          <p className="text-2xl font-extrabold tracking-tight text-red-600">
            {urgentCount}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Urgent Pins
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white p-3.5 text-center shadow-xs">
          <p className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
            {totalUpvotes}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            &ldquo;Me Too!&rdquo;
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white p-3.5 text-center shadow-xs">
          <p className="text-2xl font-extrabold tracking-tight text-emerald-600">
            {fixedCount}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Verified Fixed
          </p>
        </div>
      </motion.section>

      {/* How It Works Cards */}
      <section className="mb-8">
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          How It Works
        </h2>
        <div className="space-y-3">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + idx * 0.08 }}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${feat.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">{feat.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Trust & Feature Pills */}
      <section className="rounded-3xl bg-[#0F172A] p-5 text-white shadow-lg">
        <h3 className="text-base font-extrabold tracking-tight">
          Built for real civic accountability.
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          No clutter, no sign-up walls—just verifiable proof that moves authorities.
        </p>

        <div className="mt-4 space-y-2.5 text-xs font-medium text-slate-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Anonymous reporting toggle protects citizen privacy
          </div>
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-emerald-400" />
            Instant English & Tamil UI and complaint drafts
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-400" />
            Installable PWA—works right from your phone home screen
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Live Supabase sync & Gemini Vision tagging
          </div>
        </div>
      </section>
    </div>
  );
}