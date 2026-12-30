'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { recordStreakAction } from '@/lib/streak';
import { mockIssues } from '@/data/mockIssues';
import { DICTIONARY } from '@/lib/i18n';
import type { Issue, Language } from '@/types';

type TranslationKey = keyof typeof DICTIONARY.en;

interface AppContextType {
  issues: Issue[];
  setIssues: React.Dispatch<React.SetStateAction<Issue[]>>;
  loadingIssues: boolean;
  upvotedIds: string[];
  toggleUpvote: (id: string) => Promise<void>;
  language: Language;
  setLanguage: (lang: Language) => void;
  myReportsCount: number;
  fixScore: number;
  t: (key: TranslationKey) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [issues, setIssues] = useState<Issue[]>(mockIssues);
  const [loadingIssues, setLoadingIssues] = useState(true);
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [language, setLanguageState] = useState<Language>('en');
  const [myReportsCount, setMyReportsCount] = useState(1);

  // Load saved preferences from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedLang = localStorage.getItem('civic_snap_lang') as Language | null;
    if (savedLang === 'en' || savedLang === 'ta') {
      setLanguageState(savedLang);
    }

    const savedUpvotes = localStorage.getItem('civic_snap_upvotes');
    if (savedUpvotes) {
      try {
        setUpvotedIds(JSON.parse(savedUpvotes));
      } catch {
        // ignore invalid JSON
      }
    }

    const savedReports = Number(localStorage.getItem('civic_snap_my_reports') || '1');
    setMyReportsCount(savedReports);
  }, []);

  // Fetch live issues from Supabase (fallback to mockIssues)
  useEffect(() => {
    async function fetchIssues() {
      if (!isSupabaseConfigured || !supabase) {
        setLoadingIssues(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('issues')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          setIssues(data as Issue[]);
        }
      } catch (err) {
        console.error('Failed to fetch issues:', err);
      } finally {
        setLoadingIssues(false);
      }
    }

    fetchIssues();
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('civic_snap_lang', lang);
    }
  };

  const toggleUpvote = async (id: string) => {
    const alreadyUpvoted = upvotedIds.includes(id);
    const nextUpvoted = alreadyUpvoted
      ? upvotedIds.filter((item) => item !== id)
      : [...upvotedIds, id];

    setUpvotedIds(nextUpvoted);
    if (typeof window !== 'undefined') {
      localStorage.setItem('civic_snap_upvotes', JSON.stringify(nextUpvoted));
    }

    // Record daily streak when upvoting
    if (!alreadyUpvoted) {
      recordStreakAction();
    }

    // Optimistic UI update
    const delta = alreadyUpvoted ? -1 : 1;
    let updatedCount = 0;

    setIssues((prev: Issue[]) =>
      prev.map((issue) => {
        if (issue.id !== id) return issue;
        updatedCount = Math.max(0, issue.upvotes_count + delta);
        return { ...issue, upvotes_count: updatedCount };
      })
    );

    // Sync with Supabase if configured
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('issues')
          .update({ upvotes_count: updatedCount })
          .eq('id', id);
      } catch (err) {
        console.error('Upvote sync error:', err);
      }
    }
  };

  const fixScore = useMemo(() => {
    return myReportsCount * 25 + upvotedIds.length * 10;
  }, [myReportsCount, upvotedIds.length]);

  const t = (key: TranslationKey): string => {
    return DICTIONARY[language]?.[key] || DICTIONARY.en[key] || key;
  };

  return (
    <AppContext.Provider
      value={{
        issues,
        setIssues,
        loadingIssues,
        upvotedIds,
        toggleUpvote,
        language,
        setLanguage,
        myReportsCount,
        fixScore,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside an AppProvider');
  }
  return ctx;
}