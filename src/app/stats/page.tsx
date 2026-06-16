'use client';

// ============================================================
// 统计页 — 大人看曲线 / 热力图 / 薄弱词; 孩子看星星成就
// ============================================================

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, Flame, Target, TrendingUp, AlertCircle } from 'lucide-react';
import {
  getActiveProfile,
  getAllProgressForUser,
  getAllSessions,
  getStreak,
} from '@/lib/storage';
import { getWordsForRole } from '@/lib/words';
import { retentionRate } from '@/lib/srs';
import type { Profile, UserWordProgress, Word, StudySession } from '@/types';

export default function StatsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<(UserWordProgress & { word?: Word })[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [words, setWords] = useState<Word[]>([]);

  useEffect(() => {
    const p = getActiveProfile();
    if (!p) {
      router.replace('/');
      return;
    }
    setProfile(p);
    const w = getWordsForRole(p.role);
    setWords(w);
    const wordMap = new Map(w.map((x) => [x.id, x]));
    setProgress(getAllProgressForUser(p.id).map((pr) => ({ ...pr, word: wordMap.get(pr.word_id) })));
    setSessions(getAllSessions(p.id));
  }, [router]);

  if (!profile) return <div className="min-h-screen grid place-items-center text-zinc-400">加载中…</div>;

  const isChild = profile.role === 'child';
  const total = progress.length;
  const mastered = progress.filter((p) => p.status === 'mastered').length;
  const streak = getStreak(profile.id);
  const totalXp = progress.reduce((s, p) => s + p.correct_count * 5, 0);

  return (
    <div className={isChild ? 'min-h-screen theme-child' : 'min-h-screen bg-zinc-50'}>
      <header className="flex items-center gap-3 px-5 pt-8 pb-4 max-w-md mx-auto">
        <Link href="/" className="p-2 text-zinc-400">
          <Home className="w-5 h-5" />
        </Link>
        <h1 className="font-bold text-zinc-800">{isChild ? '我的星星' : '学习统计'}</h1>
      </header>

      <div className="max-w-md mx-auto px-5 pb-24 space-y-4">
        {/* 概览卡片 */}
        <div className="grid grid-cols-3 gap-3">
          <Stat icon={<Flame className="w-4 h-4" />} label="连续" value={`${streak}天`} tone="orange" child={isChild} />
          <Stat icon={<Target className="w-4 h-4" />} label="已学" value={`${total}`} tone="blue" child={isChild} />
          <Stat icon={<TrendingUp className="w-4 h-4" />} label={isChild ? '星星' : '掌握'} value={`${isChild ? totalXp : mastered}`} tone="green" child={isChild} />
        </div>

        {/* 最近 14 天热力图 */}
        <div className={`rounded-2xl p-5 ${isChild ? 'bg-white/70' : 'bg-white'}`}>
          <h2 className="font-bold text-zinc-700 mb-3 text-sm">最近 14 天</h2>
          <Heatmap sessions={sessions} />
        </div>

        {/* 大人: 薄弱词列表 */}
        {!isChild && (
          <div className="rounded-2xl bg-white p-5">
            <h2 className="flex items-center gap-2 font-bold text-zinc-700 mb-3 text-sm">
              <AlertCircle className="w-4 h-4 text-red-500" /> 薄弱词 (记忆留存低)
            </h2>
            <WeakList progress={progress} />
          </div>
        )}

        {/* 孩子: 成就徽章 */}
        {isChild && (
          <div className="rounded-2xl bg-white/70 p-5">
            <h2 className="font-bold text-purple-700 mb-3 text-sm">🏅 我的成就</h2>
            <Badges xp={totalXp} streak={streak} mastered={mastered} />
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ icon, label, value, tone, child }: {
  icon: React.ReactNode; label: string; value: string;
  tone: 'orange' | 'blue' | 'green'; child: boolean;
}) {
  const colors = {
    orange: 'bg-orange-50 text-orange-600',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
  }[tone];
  return (
    <div className={`rounded-2xl p-3 ${child ? 'bg-white/70' : 'bg-white'} border ${child ? 'border-purple-100' : 'border-zinc-100'}`}>
      <div className={`inline-flex p-1.5 rounded-lg ${colors}`}>{icon}</div>
      <p className="text-xl font-bold text-zinc-800 mt-1">{value}</p>
      <p className="text-xs text-zinc-400">{label}</p>
    </div>
  );
}

function Heatmap({ sessions }: { sessions: StudySession[] }) {
  const map = new Map(sessions.map((s) => [s.session_date, s.new_count + s.review_count]));
  const days: { date: string; count: number }[] = [];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    days.push({ date: ds, count: map.get(ds) ?? 0 });
  }
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <div className="flex gap-1.5">
      {days.map((d) => {
        const intensity = d.count === 0 ? 0 : Math.ceil((d.count / max) * 4);
        const bg = ['', 'bg-purple-200', 'bg-purple-400', 'bg-purple-500', 'bg-purple-700'][intensity];
        return (
          <div key={d.date} className="flex-1 text-center">
            <div className={`aspect-square rounded-md ${bg || 'bg-zinc-100'}`} title={`${d.date}: ${d.count}词`} />
            <span className="text-[10px] text-zinc-400 mt-1 block">
              {d.date.slice(5)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function WeakList({ progress }: { progress: (UserWordProgress & { word?: Word })[] }) {
  const weak = progress
    .map((p) => ({ word: p.word?.word ?? '?', ret: retentionRate(p), wrong: p.wrong_count }))
    .filter((x) => x.wrong > 0 || x.ret < 75)
    .sort((a, b) => a.ret - b.ret)
    .slice(0, 8);

  if (weak.length === 0) {
    return <p className="text-sm text-zinc-400">暂无薄弱词, 表现很稳! 🎈</p>;
  }
  return (
    <ul className="space-y-2">
      {weak.map((w) => (
        <li key={w.word} className="flex items-center justify-between text-sm">
          <span className="font-medium text-zinc-800">{w.word}</span>
          <span className="text-xs text-zinc-400">
            留存 {w.ret}% · 错 {w.wrong} 次
          </span>
        </li>
      ))}
    </ul>
  );
}

function Badges({ xp, streak, mastered }: { xp: number; streak: number; mastered: number }) {
  const all = [
    { id: 'first', icon: '🌱', name: '初出茅庐', desc: '学会第1个词', got: xp > 0 },
    { id: 'ten',   icon: '⭐', name: '小有成就', desc: '攒10颗星', got: xp >= 10 },
    { id: 'fifty', icon: '🌟', name: '星星收集者', desc: '攒50颗星', got: xp >= 50 },
    { id: 's3',    icon: '🔥', name: '坚持3天', desc: '连续3天', got: streak >= 3 },
    { id: 's7',    icon: '🔥', name: '一周达人', desc: '连续7天', got: streak >= 7 },
    { id: 'm10',   icon: '🏆', name: '小学者', desc: '掌握10词', got: mastered >= 10 },
  ];
  return (
    <div className="grid grid-cols-3 gap-3">
      {all.map((b) => (
        <div
          key={b.id}
          className={`rounded-2xl p-3 text-center transition ${
            b.got ? 'bg-gradient-to-br from-amber-100 to-yellow-200' : 'bg-zinc-100 opacity-50 grayscale'
          }`}
        >
          <div className="text-3xl mb-1">{b.got ? b.icon : '🔒'}</div>
          <p className="text-xs font-bold text-zinc-700">{b.name}</p>
          <p className="text-[10px] text-zinc-400">{b.desc}</p>
        </div>
      ))}
    </div>
  );
}
