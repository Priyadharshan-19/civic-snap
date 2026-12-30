'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { DICTIONARY } from '@/lib/i18n';
import { MOCK_ISSUES } from '@/lib/mockData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Issue, Language } from '@/types';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  issues: Issue[];
  setIssues: React.Dispatch<React.SetStateAction<Issue[]>>;
  upvotedIds: string[];
  toggleUpvote: (issueId: string) => Promise<void>;
  myReportsCount: number;
  fixScore: number;
  loadingIssues: boolean;
  refreshIssues: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [myReportsCount, setMyReportsCount] = useState<number>(1);
  const [loadingIssues, setLoadingIssues] = useState<boolean>(false);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('civic_snap_lang', lang);
    }
  };

  const t = (key: string) => DICTIONARY[language][key] ?? DICTIONARY.en[key] ?? key;

  const refreshIssues = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setLoadingIssues(true);
    try {
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        setIssues(data as Issue[]);
      }
    } finally {
      setLoadingIssues(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('civic_snap_lang') as Language | null;
      if (savedLang === 'en' || savedLang === 'ta') setLanguageState(savedLang);

      const savedUpvotes = localStorage.getItem('civic_snap_upvotes');
      if (savedUpvotes) setUpvotedIds(JSON.parse(savedUpvotes));

      const savedReports = localStorage.getItem('civic_snap_my_reports');
      if (savedReports) setMyReportsCount(Number(savedReports));
    }
    refreshIssues();
  }, []);

  const toggleUpvote = async (issueId: string) => {
    const alreadyUpvoted = upvotedIds.includes(issueId);
    const nextUpvoted = alreadyUpvoted
      ? upvotedIds.filter((id) => id !== issueId)
      : [...upvotedIds, issueId];

    setUpvotedIds(nextUpvoted);
    if (typeof window !== 'undefined') {
      localStorage.setItem('civic_snap_upvotes', JSON.stringify(nextUpvoted));
    }

    setIssues((prev) =>
      prev.map((item) =>
        item.id === issueId
          ? { ...item, upvotes_count: Math.max(0, item.upvotes_count + (alreadyUpvoted ? -1 : 1)) }
          : item
      )
    );

    if (isSupabaseConfigured && supabase) {
      const target = issues.find((i) => i.id === issueId);
      if (target) {
        const newCount = Math.max(0, target.upvotes_count + (alreadyUpvoted ? -1 : 1));
        await supabase.from('issues').update({ upvotes_count: newCount }).eq('id', issueId);
      }
    }
  };

  const fixScore = myReportsCount * 20 + upvotedIds.length * 5;

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        issues,
        setIssues,
        upvotedIds,
        toggleUpvote,
        myReportsCount,
        fixScore,
        loadingIssues,
        refreshIssues,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}