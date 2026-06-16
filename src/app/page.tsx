'use client';

// ============================================================
// 首页 — 根据角色显示不同入口
//  - parent: 数据卡片 + 学习入口 + 查看女儿
//  - child:  星球冒险入口 (亮色)
// 首次进入自动跳 onboarding
// ============================================================

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Flame, BookOpen, BarChart3, RefreshCw, Sparkles, Trophy, RotateCcw } from 'lucide-react';
import {
  isOnboarded,
  getActiveProfile,
  getProfiles,
  setActiveId,
  getSessionToday,
  getStreak,
  getDueCount,
  resetAll,
} from '@/lib/storage';
import type { Profile } from '@/types';

export default function HomePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [all, setAll] = useState<Profile[]>([]);

  useEffect(() => {
    if (!isOnboarded()) {
      router.replace('/onboarding');
      return;
    }
    const p = getActiveProfile();
    setProfile(p);
    setAll(getProfiles());
  }, [router]);

  if (!profile) return <div className="min-h-screen grid place-items-center text-zinc-400">加载中…</div>;

  const session = getSessionToday(profile.id);
  const streak = getStreak(profile.id);
  const dueCount = getDueCount(profile.id);
  const doneToday = session.new_count + session.review_count;
  const goal = profile.daily_goal;
  const progressPct = Math.min(100, Math.round((doneToday / goal) * 100));

  const isChild = profile.role === 'child';

  // 切换到另一个角色
  const switchTo = (id: string) => {
    setActiveId(id);
    setProfile(getProfiles().find((p) => p.id === id) ?? null);
  };

  return (
    <div className={isChild ? 'min-h-screen theme-child' : 'min-h-screen'}>
      <div className="max-w-md mx-auto px-5 pt-8 pb-24">
        {/* 顶栏: 头像 + 切换 */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="text-4xl">{profile.avatar}</div>
            <div>
              <p className="text-xs text-zinc-400">
                {isChild ? '宝贝' : '家长'}模式
              </p>
              <p className="font-bold text-zinc-800">{profile.name}</p>
            </div>
          </div>
          <button
            onClick={() => {
              if (confirm('确定重置所有数据吗? (会清空所有进度)')) {
                resetAll();
                router.replace('/onboarding');
              }
            }}
            className="p-2 rounded-full text-zinc-300 hover:bg-zinc-100"
            title="重置数据"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </header>

        {/* —— 今日进度大卡片 —— */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-3xl p-6 mb-5 shadow-sm ${
            isChild
              ? 'bg-white/80 backdrop-blur'
              : 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`flex items-center gap-1.5 text-sm ${isChild ? 'text-orange-500' : 'text-orange-200'}`}>
              <Flame className="w-4 h-4" />
              <span className="font-bold">{streak}</span> 天连续
            </div>
            <span className={`text-sm ${isChild ? 'text-zinc-400' : 'text-white/70'}`}>
              {doneToday} / {goal}
            </span>
          </div>

          <div className={`h-2.5 rounded-full overflow-hidden mb-4 ${isChild ? 'bg-purple-100' : 'bg-white/20'}`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              className={`h-full ${isChild ? 'bg-purple-500' : 'bg-white'}`}
            />
          </div>

          <Link
            href="/learn"
            className={`flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-lg active:scale-95 transition ${
              isChild
                ? 'bg-purple-600 text-white'
                : 'bg-white text-purple-700'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            {progressPct >= 100 ? '继续复习' : progressPct > 0 ? '继续学习' : '开始今天的学习'}
          </Link>
        </motion.div>

        {/* —— 角色切换 —— */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {all.map((p) => (
            <button
              key={p.id}
              onClick={() => switchTo(p.id)}
              className={`flex items-center gap-2 p-3 rounded-2xl border-2 transition ${
                p.id === profile.id
                  ? 'border-purple-400 bg-purple-50'
                  : 'border-zinc-200 bg-white'
              }`}
            >
              <span className="text-2xl">{p.avatar}</span>
              <div className="text-left min-w-0">
                <p className="font-semibold text-sm text-zinc-800 truncate">{p.name}</p>
                <p className="text-xs text-zinc-400">{p.role === 'parent' ? '家长' : '宝贝'}</p>
              </div>
            </button>
          ))}
        </div>

        {/* 复习入口 */}
        {dueCount > 0 && (
          <Link
            href="/review"
            className={`flex items-center justify-between p-4 rounded-2xl mb-3 border active:scale-95 transition ${
              isChild ? 'bg-white/70 border-indigo-200' : 'bg-white border-indigo-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${isChild ? 'bg-indigo-100 text-indigo-600' : 'bg-indigo-50 text-indigo-600'}`}>
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-zinc-800">复习到期词</p>
                <p className="text-xs text-zinc-400">{dueCount} 个词等待复习</p>
              </div>
            </div>
            <span className="text-indigo-500 font-bold">→</span>
          </Link>
        )}

        {/* —— 次级入口 —— */}
        <div className="grid grid-cols-2 gap-3">
          <CardLink
            href="/stats"
            icon={<BarChart3 className="w-5 h-5" />}
            title="学习统计"
            desc={isChild ? '我的星星' : '曲线 / 热力图'}
            child={isChild}
          />

          {isChild ? (
            <CardLink
              href="/child"
              icon={<Sparkles className="w-5 h-5" />}
              title="星球冒险"
              desc="玩游戏收集 ⭐"
              child
            />
          ) : (
            <CardLink
              href="/parent"
              icon={<Trophy className="w-5 h-5" />}
              title="查看宝贝"
              desc="女儿的学习进度"
              child={false}
            />
          )}
        </div>

        {/* 设置入口 */}
        <Link
          href="/settings"
          className="block mt-5 text-center text-sm text-zinc-400 py-3"
        >
          ⚙️ 设置 (发音语速 / 每日目标)
        </Link>
      </div>
    </div>
  );
}

function CardLink({
  href, icon, title, desc, child,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  child: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block p-4 rounded-2xl border transition active:scale-95 ${
        child ? 'bg-white/70 border-purple-200' : 'bg-white border-zinc-200'
      }`}
    >
      <div className={`inline-flex p-2 rounded-xl mb-2 ${child ? 'bg-purple-100 text-purple-600' : 'bg-zinc-100 text-zinc-600'}`}>
        {icon}
      </div>
      <p className="font-bold text-zinc-800">{title}</p>
      <p className="text-xs text-zinc-400 mt-0.5">{desc}</p>
    </Link>
  );
}
