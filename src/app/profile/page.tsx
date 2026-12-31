'use client';

import { Award, ShieldCheck, Globe, Flame, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

// Civic Snap profile & streak view — production build verified
export default function ProfilePage() {
  const { language, setLanguage, myReportsCount, upvotedIds, fixScore, t } = useApp();

  const badges = [
    {
      id: 'first',
      title: 'First Reporter',
      desc: 'Submitted your first issue',
      unlocked: myReportsCount >= 1,
      icon: Flame,
    },
    {
      id: 'guardian',
      title: 'Street Guardian',
      desc: 'Supported 3+ community spots',
      unlocked: upvotedIds.length >= 3,
      icon: ShieldCheck,
    },
    {
      id: 'hero',
      title: 'Neighborhood Hero',
      desc: 'Reached 100+ Fix Score',
      unlocked: fixScore >= 100,
      icon: Award,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 pb-8 pt-5">
      <div className="mb-4">
        <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A]">
          Civic Profile
        </h1>
        <p className="text-xs font-medium text-slate-500">
          Your local impact & app preferences
        </p>
      </div>

      {/* Fix Score Card */}
      <div className="mb-4 rounded-3xl bg-[#0F172A] p-5 text-white shadow-lg">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {t('fixScore')}
        </p>
        <div className="mt-1 flex items-end justify-between">
          <span className="text-4xl font-extrabold tracking-tight">{fixScore}</span>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-400">
            Active Citizen
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
          <div>
            <p className="text-lg font-extrabold">{myReportsCount}</p>
            <p className="text-[11px] text-slate-400">Reports Pinned</p>
          </div>
          <div>
            <p className="text-lg font-extrabold">{upvotedIds.length}</p>
            <p className="text-[11px] text-slate-400">Issues Upvoted</p>
          </div>
        </div>
      </div>

      {/* Language Toggle */}
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A]">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0F172A]">{t('languageLabel')}</p>
            <p className="text-[11px] text-slate-500">UI & AI complaint language</p>
          </div>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setLanguage('en')}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-bold transition',
              language === 'en' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-slate-500'
            )}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('ta')}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-bold transition',
              language === 'ta' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-slate-500'
            )}
          >
            தமிழ்
          </button>
        </div>
      </div>

      {/* Civic Badges */}
      <h2 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Civic Badges
      </h2>
      <div className="space-y-2.5">
        {badges.map((badge) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.id}
              className={cn(
                'flex items-center gap-3 rounded-2xl border p-3.5',
                badge.unlocked
                  ? 'border-slate-200/70 bg-white shadow-xs'
                  : 'border-dashed border-slate-200 bg-slate-50 opacity-60'
              )}
            >
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  badge.unlocked
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-slate-200 text-slate-400'
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[#0F172A]">{badge.title}</p>
                <p className="text-[11px] text-slate-500">{badge.desc}</p>
              </div>
              {badge.unlocked && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}