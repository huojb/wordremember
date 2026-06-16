'use client';

// ============================================================
// 孩子主页 — 星球冒险地图
// 不同主题 = 不同星球 (颜色/动物/食物...), 已学的词数决定星球是否点亮
// 点星球 = 进今日学习
// ============================================================

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, Star } from 'lucide-react';
import { getActiveProfile, getAllProgressForUser, getStreak } from '@/lib/storage';
import { getWordsForRole } from '@/lib/words';
import type { Profile, Word } from '@/types';

// 星球配置: theme -> {emoji, name}
const PLANETS: Record<string, { emoji: string; name: string; color: string }> = {
  color:    { emoji: '🌈', name: '彩虹星球', color: 'from-pink-300 to-purple-300' },
  family:   { emoji: '👨‍👩‍👧', name: '家人星球', color: 'from-orange-300 to-red-300' },
  animal:   { emoji: '🐾', name: '动物星球', color: 'from-green-300 to-teal-300' },
  food:     { emoji: '🍎', name: '美食星球', color: 'from-yellow-300 to-orange-300' },
  emotion:  { emoji: '😊', name: '心情星球', color: 'from-purple-300 to-pink-300' },
  school:   { emoji: '🏫', name: '校园星球', color: 'from-blue-300 to-cyan-300' },
  body:     { emoji: '✋', name: '身体星球', color: 'from-rose-300 to-pink-300' },
  daily:    { emoji: '⭐', name: '日常星球', color: 'from-amber-300 to-yellow-300' },
};

export default function ChildHomePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [learnedIds, setLearnedIds] = useState<Set<string>>(new Set());
  const [stars, setStars] = useState(0);

  useEffect(() => {
    const p = getActiveProfile();
    if (!p || p.role !== 'child') {
      router.replace('/');
      return;
    }
    setProfile(p);
    const w = getWordsForRole('child');
    setWords(w);
    const progress = getAllProgressForUser(p.id);
    const learned = new Set(
      progress.filter((pr) => pr.status !== 'new').map((pr) => pr.word_id),
    );
    setLearnedIds(learned);
    setStars(progress.reduce((s, pr) => s + pr.correct_count, 0));
  }, [router]);

  if (!profile) return <div className="min-h-screen grid place-items-center text-zinc-400">加载中…</div>;

  const streak = getStreak(profile.id);

  // 按主题分组
  const themes = Array.from(new Set(words.map((w) => w.theme).filter(Boolean))) as string[];

  return (
    <div className="min-h-screen theme-child">
      {/* 顶栏 */}
      <header className="flex items-center justify-between px-5 pt-8 pb-4 max-w-md mx-auto">
        <Link href="/" className="p-2 text-purple-400">
          <Home className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3 bg-white/70 rounded-full px-4 py-1.5">
          <span className="flex items-center gap-1 text-orange-500 font-bold text-sm">
            🔥 {streak}
          </span>
          <span className="flex items-center gap-1 text-amber-500 font-bold text-sm">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {stars}
          </span>
        </div>
      </header>

      <div className="max-w-md mx-auto px-5 pb-24">
        <h1 className="text-2xl font-extrabold text-purple-700 mb-1">
          🪐 {profile.name}的星球冒险
        </h1>
        <p className="text-sm text-purple-400 mb-6">
          学习单词, 点亮每个星球!
        </p>

        {/* 今日任务大卡片 */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push('/learn')}
          className="w-full rounded-3xl p-6 mb-8 bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg text-left relative overflow-hidden"
        >
          <div className="absolute -right-6 -top-6 text-7xl opacity-20">🚀</div>
          <p className="text-sm text-white/80">今天的任务</p>
          <p className="text-2xl font-extrabold mt-1">出发去学习!</p>
          <p className="text-sm text-white/90 mt-2">每天 {profile.daily_goal} 个新单词 →</p>
        </motion.button>

        {/* 星球网格 */}
        <h2 className="font-bold text-purple-700 mb-3">🌟 我的星球</h2>
        <div className="grid grid-cols-2 gap-4">
          {themes.map((t, i) => {
            const planet = PLANETS[t] ?? PLANETS.daily;
            const themeWords = words.filter((w) => w.theme === t);
            const learnedCount = themeWords.filter((w) => learnedIds.has(w.id)).length;
            const unlocked = i === 0 || learnedCount > 0 || themes.slice(0, i).every(
              (prev) => words.filter((w) => w.theme === prev).every((w) => learnedIds.has(w.id)),
            );
            const complete = themeWords.length > 0 && learnedCount === themeWords.length;

            return (
              <motion.button
                key={t}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/learn')}
                className={`relative rounded-3xl p-5 bg-gradient-to-br ${planet.color} aspect-square flex flex-col items-center justify-center text-center shadow-sm ${
                  !unlocked ? 'opacity-40' : ''
                }`}
              >
                <motion.div
                  animate={unlocked ? { y: [0, -4, 0] } : {}}
                  transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.2 }}
                  className="text-5xl mb-2"
                >
                  {unlocked ? planet.emoji : '🔒'}
                </motion.div>
                <p className="font-bold text-white text-sm drop-shadow">{planet.name}</p>
                <p className="text-xs text-white/80 mt-0.5">
                  {unlocked ? `${learnedCount}/${themeWords.length}` : '未解锁'}
                </p>
                {complete && <span className="absolute top-2 right-2 text-lg">✅</span>}
              </motion.button>
            );
          })}
        </div>

        {/* 鼓励语 */}
        <p className="text-center text-purple-400 text-sm mt-8">
          {stars >= 50 ? '哇, 你已经攒了好多星星! 🌟' : stars > 0 ? '继续努力, 星星越来越多啦!' : '开始你的第一次冒险吧!'}
        </p>
      </div>
    </div>
  );
}
