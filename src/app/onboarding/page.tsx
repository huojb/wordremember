'use client';

// ============================================================
// Onboarding — 首次进入, 创建爸爸 + 女儿两个角色 (本地)
// 设计极简: 选头像 + 输名字 + 选每日目标 → 完成
// ============================================================

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { setOnboarded, saveProfiles, setActiveId } from '@/lib/storage';
import { goTo } from '@/lib/nav';
import type { Profile } from '@/types';

const PARENT_AVATARS = ['👨', '🧔', '👨‍💼', '🧑‍🦰'];
const CHILD_AVATARS = ['👧', '🧒', '👱‍♀️', '🧑‍🎤'];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [parent, setParent] = useState({ name: '爸爸', avatar: '👨', goal: 20 });
  const [child, setChild] = useState({ name: '', avatar: '👧', goal: 12 });

  const finish = () => {
    const now = new Date().toISOString();
    const dad: Profile = {
      id: 'u_parent',
      auth_user_id: null,
      family_id: 'local',
      role: 'parent',
      name: parent.name || '爸爸',
      avatar: parent.avatar,
      daily_goal: parent.goal,
      xp: 0,
      coins: 0,
      settings: { theme: 'parent', tts_rate: 0.9, new_per_day: parent.goal },
      interests: [],
      created_at: now,
    };
    const girl: Profile = {
      id: 'u_child',
      auth_user_id: null,
      family_id: 'local',
      role: 'child',
      name: child.name || '宝贝',
      avatar: child.avatar,
      daily_goal: child.goal,
      xp: 0,
      coins: 0,
      settings: { theme: 'child', tts_rate: 0.85, new_per_day: child.goal, child_theme: 'planet' },
      interests: [],
      created_at: now,
    };
    saveProfiles([dad, girl]);
    setActiveId(dad.id);
    setOnboarded(true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('lexi-profile-change'));
    }
    router.replace('/');
    setTimeout(() => goTo('/'), 400);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center max-w-md mx-auto px-6 py-10">
      {/* 进度点 */}
      <div className="flex justify-center gap-2 mb-8">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition ${i <= step ? 'bg-purple-500' : 'bg-zinc-300'}`}
          />
        ))}
      </div>

      {step === 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="text-6xl mb-4">🪐</div>
          <h1 className="text-3xl font-extrabold text-zinc-800">词星球 LexiPlanet</h1>
          <p className="mt-3 text-zinc-500 leading-relaxed">
            爸爸高效背单词, 女儿趣味玩单词。<br />
            一个 App, 两种乐趣。
          </p>
          <button
            onClick={() => setStep(1)}
            className="mt-10 w-full py-4 rounded-2xl bg-purple-600 text-white text-lg font-bold active:scale-95 transition"
          >
            开始 →
          </button>
        </motion.div>
      )}

      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="text-2xl font-bold text-zinc-800 mb-1">爸爸的信息 👨</h2>
          <p className="text-sm text-zinc-500 mb-6">用于 CET-4 高效学习模式</p>

          <label className="block text-sm font-medium text-zinc-600 mb-2">选头像</label>
          <div className="grid grid-cols-4 gap-3 mb-6">
            {PARENT_AVATARS.map((a) => (
              <button
                key={a}
                onClick={() => setParent({ ...parent, avatar: a })}
                className={`aspect-square text-4xl rounded-2xl border-2 transition ${
                  parent.avatar === a ? 'border-purple-500 bg-purple-50' : 'border-zinc-200'
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <label className="block text-sm font-medium text-zinc-600 mb-2">名字</label>
          <input
            value={parent.name}
            onChange={(e) => setParent({ ...parent, name: e.target.value })}
            placeholder="爸爸"
            className="w-full px-4 py-3 rounded-2xl border-2 border-zinc-200 focus:border-purple-400 outline-none mb-6"
          />

          <label className="block text-sm font-medium text-zinc-600 mb-2">每天学几个词</label>
          <div className="flex gap-2 mb-8">
            {[10, 20, 30].map((g) => (
              <button
                key={g}
                onClick={() => setParent({ ...parent, goal: g })}
                className={`flex-1 py-3 rounded-2xl font-bold transition ${
                  parent.goal === g ? 'bg-purple-600 text-white' : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full py-4 rounded-2xl bg-purple-600 text-white text-lg font-bold active:scale-95"
          >
            下一步 →
          </button>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="text-2xl font-bold text-zinc-800 mb-1">宝贝的信息 👧</h2>
          <p className="text-sm text-zinc-500 mb-6">用趣味游戏模式学小学单词</p>

          <label className="block text-sm font-medium text-zinc-600 mb-2">选头像</label>
          <div className="grid grid-cols-4 gap-3 mb-6">
            {CHILD_AVATARS.map((a) => (
              <button
                key={a}
                onClick={() => setChild({ ...child, avatar: a })}
                className={`aspect-square text-4xl rounded-2xl border-2 transition ${
                  child.avatar === a ? 'border-purple-500 bg-purple-50' : 'border-zinc-200'
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <label className="block text-sm font-medium text-zinc-600 mb-2">宝贝的名字</label>
          <input
            value={child.name}
            onChange={(e) => setChild({ ...child, name: e.target.value })}
            placeholder="例如: 小美"
            className="w-full px-4 py-3 rounded-2xl border-2 border-zinc-200 focus:border-purple-400 outline-none mb-6"
          />

          <label className="block text-sm font-medium text-zinc-600 mb-2">每天玩几个词</label>
          <div className="flex gap-2 mb-8">
            {[8, 12, 15].map((g) => (
              <button
                key={g}
                onClick={() => setChild({ ...child, goal: g })}
                className={`flex-1 py-3 rounded-2xl font-bold transition ${
                  child.goal === g ? 'bg-purple-600 text-white' : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <button
            onClick={finish}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 text-white text-lg font-bold active:scale-95"
          >
            🎉 开始使用
          </button>
        </motion.div>
      )}
    </div>
  );
}
