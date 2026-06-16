'use client';

// ============================================================
// 家长页 — 查看女儿进度
// 复用 ParentDashboard 组件, 从本地存储读孩子数据
// ============================================================

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home } from 'lucide-react';
import { ParentDashboard } from '@/components/parent/ParentDashboard';
import {
  getSessionToday,
  getAllProgressForUser,
  getStreak,
} from '@/lib/storage';
import { useProfileGate, GateLoading } from '@/hooks/useProfileGate';
import { getWordsForRole } from '@/lib/words';
import type { Profile, UserWordProgress, Word } from '@/types';

export default function ParentPage() {
  const { status, allProfiles } = useProfileGate();
  const [child, setChild] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<(UserWordProgress & { word?: Word })[]>([]);
  const [today, setToday] = useState<{ new_count: number; review_count: number; correct_count: number } | undefined>();
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const c = allProfiles.find((p) => p.role === 'child');
    if (!c) return;
    setChild(c);
    const words = getWordsForRole('child');
    const wordMap = new Map(words.map((w) => [w.id, w]));
    const pr = getAllProgressForUser(c.id).map((p) => ({
      ...p,
      word: wordMap.get(p.word_id),
    }));
    setProgress(pr);
    const s = getSessionToday(c.id);
    setToday({ new_count: s.new_count, review_count: s.review_count, correct_count: s.correct_count });
    setStreak(getStreak(c.id));
  }, [allProfiles]);

  if (status !== 'ready' || !child) return <GateLoading />;

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="flex items-center gap-3 px-5 pt-8 pb-4 max-w-md mx-auto">
        <Link href="/" className="p-2 text-zinc-400">
          <Home className="w-5 h-5" />
        </Link>
        <h1 className="font-bold text-zinc-800">宝贝进度</h1>
      </header>

      <div className="max-w-md mx-auto px-5 pb-24">
        <ParentDashboard
          child={child}
          todaySession={today}
          progress={progress}
          streak={streak}
        />
      </div>
    </div>
  );
}
