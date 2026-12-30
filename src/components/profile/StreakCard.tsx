'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Trophy, Check } from 'lucide-react';
import { getLast7Days, getStreakData, type StreakData } from '@/lib/streak';
import { cn } from '@/lib/utils';

export default function StreakCard() {
  const [streak, setStreak] = useState<StreakData>({
    current: 0,
    longest: 0,
    lastActiveDate: null,
    activeDays: [],
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setStreak(getStreakData());
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="skeleton-shimmer h-40 w-full rounded-3xl" />;
  }

  const week = getLast7Days();
  const isActiveToday = streak.lastActiveDate === week[6].key;

  const message =
    streak.current === 0
      ? 'Snap or upvote one issue today to start your streak.'
      : streak.current < 3
      ? 'Great start! Keep showing up for your street.'
      : streak.current < 7
      ? `On fire! ${7 - streak.current} more days to hit a 7-day streak.`
      : 'Unstoppable Civic Champion! Your ward counts on you.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-orange-50/60 p-4 shadow-xs"
    >
      {/* Top Row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm',
              streak.current > 0
                ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white'
                : 'bg-slate-200 text-slate-400'
            )}
          >
            <Flame
              className={cn(
                'h-6 w-6',
                streak.current > 0 && 'fill-white/90'
              )}
            />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Civic Streak
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                {streak.current}
              </span>
              <span className="text-xs font-bold text-slate-500">
                {streak.current === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-2xs">
          <Trophy className="h-3.5 w-3.5 text-amber-500" />
          Best: {streak.longest}
        </div>
      </div>

      {/* Motivational Line */}
      <p className="mt-2.5 text-xs font-medium text-slate-600">{message}</p>

      {/* 7-Day Tracker */}
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {week.map((day) => {
          const completed = streak.activeDays.includes(day.key);
          return (
            <div key={day.key} className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all',
                  completed
                    ? 'bg-orange-500 text-white shadow-xs'
                    : day.isToday
                    ? 'border-2 border-dashed border-amber-400 bg-white text-amber-600'
                    : 'bg-slate-100 text-slate-400'
                )}
              >
                {completed ? <Check className="h-4 w-4 stroke-[3]" /> : day.label}
              </div>
              <span
                className={cn(
                  'text-[9px] font-bold',
                  day.isToday ? 'text-amber-700' : 'text-slate-400'
                )}
              >
                {day.isToday ? 'Today' : day.label}
              </span>
            </div>
          );
        })}
      </div>

      {!isActiveToday && (
        <div className="mt-3 rounded-xl bg-amber-100/70 px-3 py-1.5 text-center text-[11px] font-bold text-amber-800">
          Do 1 action today (Snap or &ldquo;Me Too!&rdquo;) to keep your streak alive
        </div>
      )}
    </motion.div>
  );
}