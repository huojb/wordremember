'use client';

// ============================================================
// ParentDashboard — 家长仪表盘 (查看孩子进度)
// 展示: 今日完成度 / streak / struggling words / 建议
// 数据来源: TanStack Query 拉孩子的 progress + sessions
// ============================================================

import { Flame, TrendingDown, Sparkles, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Profile, UserWordProgress, Word } from '@/types';
import { retentionRate } from '@/lib/srs';

interface ParentDashboardProps {
  child: Profile;
  todaySession?: { new_count: number; review_count: number; correct_count: number };
  progress: (UserWordProgress & { word?: Word })[];
  streak: number;
}

export function ParentDashboard({ child, todaySession, progress, streak }: ParentDashboardProps) {
  const total = progress.length || 0;
  const mastered = progress.filter((p) => p.status === 'mastered').length;
  const completion = todaySession
    ? Math.round(((todaySession.new_count + todaySession.review_count) / child.daily_goal) * 100)
    : 0;

  // struggling words: 错误率最高 / retention 最低的 5 个
  const struggling = [...progress]
    .map((p) => ({
      word: p.word?.word ?? '?',
      retention: retentionRate(p),
      wrong: p.wrong_count,
    }))
    .filter((x) => x.wrong > 0 || x.retention < 70)
    .sort((a, b) => a.retention - b.retention)
    .slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="text-4xl">{child.avatar ?? '👧'}</div>
        <div>
          <h2 className="text-xl font-bold text-zinc-800">{child.name} 的学习</h2>
          <p className="text-sm text-zinc-500">
            今日目标 {child.daily_goal} 词 · 已坚持
            <span className="inline-flex items-center text-orange-500 font-semibold mx-1">
              <Flame className="w-3.5 h-3.5" /> {streak}
            </span>
            天
          </p>
        </div>
      </div>

      {/* 今日完成度环形 */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="今日完成"
          value={`${Math.min(completion, 100)}%`}
          tone="blue"
        />
        <StatCard
          icon={<Sparkles className="w-4 h-4" />}
          label="累计掌握"
          value={`${mastered}`}
          tone="green"
        />
        <StatCard
          icon={<Flame className="w-4 h-4" />}
          label="连续天数"
          value={`${streak}`}
          tone="orange"
        />
      </div>

      {/* 进度条 */}
      <div>
        <div className="flex justify-between text-xs text-zinc-500 mb-1">
          <span>掌握进度</span>
          <span>{mastered} / {total}</span>
        </div>
        <div className="h-2.5 rounded-full bg-zinc-100 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${total ? (mastered / total) * 100 : 0}%` }}
            className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
          />
        </div>
      </div>

      {/* 难点单词 */}
      <div className="rounded-2xl border border-zinc-200 p-4">
        <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-zinc-700">
          <TrendingDown className="w-4 h-4 text-red-500" />
          建议陪练 (薄弱词)
        </div>
        {struggling.length === 0 ? (
          <p className="text-sm text-zinc-400">暂无薄弱词, 表现很棒 🎈</p>
        ) : (
          <ul className="space-y-2">
            {struggling.map((s) => (
              <li key={s.word} className="flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-800">{s.word}</span>
                <span className="text-xs text-zinc-500">
                  记忆留存 {s.retention}% · 错 {s.wrong} 次
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 互动建议 */}
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
        💡 <b>互动小贴士:</b>{' '}
        {struggling.length > 0
          ? `今晚可以和 ${child.name} 一起用「${struggling[0].word}」造个有趣的句子!`
          : `今天全部完成, 给 ${child.name} 一个大大的拥抱吧!`}
      </div>
    </div>
  );
}

function StatCard({
  icon, label, value, tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: 'blue' | 'green' | 'orange';
}) {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
  }[tone];
  return (
    <div className="rounded-2xl border border-zinc-200 p-3">
      <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${tones}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-zinc-800 mt-1.5">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}
