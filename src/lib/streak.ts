export interface StreakData {
  current: number;
  longest: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  activeDays: string[]; // Recent YYYY-MM-DD dates
}

const STORAGE_KEY = 'civic_snap_streak';

function getTodayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function getStreakData(): StreakData {
  if (typeof window === 'undefined') {
    return { current: 0, longest: 0, lastActiveDate: null, activeDays: [] };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { current: 0, longest: 0, lastActiveDate: null, activeDays: [] };
    }
    const parsed = JSON.parse(raw) as StreakData;
    const today = getTodayKey(0);
    const yesterday = getTodayKey(-1);

    // Reset current streak if the user missed yesterday and hasn't acted today
    const isAlive =
      parsed.lastActiveDate === today || parsed.lastActiveDate === yesterday;

    return {
      current: isAlive ? parsed.current : 0,
      longest: parsed.longest || 0,
      lastActiveDate: parsed.lastActiveDate,
      activeDays: Array.isArray(parsed.activeDays) ? parsed.activeDays : [],
    };
  } catch {
    return { current: 0, longest: 0, lastActiveDate: null, activeDays: [] };
  }
}

export function recordStreakAction(): StreakData {
  if (typeof window === 'undefined') {
    return { current: 1, longest: 1, lastActiveDate: null, activeDays: [] };
  }

  const today = getTodayKey(0);
  const yesterday = getTodayKey(-1);
  const existing = getStreakData();

  // Already counted today
  if (existing.lastActiveDate === today) {
    return existing;
  }

  const nextCurrent =
    existing.lastActiveDate === yesterday ? existing.current + 1 : 1;
  const nextLongest = Math.max(existing.longest, nextCurrent);
  const nextDays = Array.from(new Set([...existing.activeDays, today])).slice(-14);

  const updated: StreakData = {
    current: nextCurrent,
    longest: nextLongest,
    lastActiveDate: today,
    activeDays: nextDays,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function getLast7Days(): { key: string; label: string; isToday: boolean }[] {
  const days: { key: string; label: string; isToday: boolean }[] = [];
  const weekdayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().split('T')[0],
      label: weekdayLabels[d.getDay()],
      isToday: i === 0,
    });
  }
  return days;
}