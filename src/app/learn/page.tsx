'use client';

// ============================================================
// 每日学习页 — App 心脏
// 流程: 取今日待学队列 (新词 + 到期复习) → 逐张呈现 → 评分/游戏 → 写入 SRS
// 孩子: 新词展示后弹 LexiPop 游戏巩固; 大人: 直接四按钮评分
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Home } from 'lucide-react';
import { WordCard } from '@/components/WordCard';
import { LexiPopGame } from '@/components/child/LexiPopGame';
import {
  getActiveProfile,
  getAllProgressForUser,
  submitReview,
  bumpSession,
  getSessionToday,
} from '@/lib/storage';
import { getWordsForRole } from '@/lib/words';
import { isDue } from '@/lib/srs';
import type { Word, Profile, Rating } from '@/types';

type Stage = 'card' | 'game' | 'done';

interface QueueItem {
  word: Word;
  isNew: boolean;
}

export default function LearnPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState<Stage>('card');
  const [rightCount, setRightCount] = useState(0);

  useEffect(() => {
    const p = getActiveProfile();
    if (!p) {
      router.replace('/');
      return;
    }
    setProfile(p);
    setQueue(buildQueue(p));
  }, [router]);

  // 构建今日队列: 复习(到期) + 新词(达到每日目标)
  function buildQueue(p: Profile): QueueItem[] {
    const allWords = getWordsForRole(p.role);
    const progressMap = new Map(
      getAllProgressForUser(p.id).map((pr) => [pr.word_id, pr]),
    );
    const now = new Date();

    // 到期的复习词 (优先难度高的)
    const review: QueueItem[] = [];
    for (const w of allWords) {
      const pr = progressMap.get(w.id);
      if (pr && pr.status !== 'new' && isDue(pr, now)) {
        review.push({ word: w, isNew: false });
      }
    }
    review.sort((a, b) => b.word.difficulty - a.word.difficulty);

    // 新词: 还没学过的, 取今日 new_per_day 个
    const newPerDay = p.settings.new_per_day ?? p.daily_goal;
    const fresh: QueueItem[] = [];
    for (const w of allWords) {
      const pr = progressMap.get(w.id);
      if (!pr || pr.status === 'new') {
        fresh.push({ word: w, isNew: true });
        if (fresh.length >= newPerDay) break;
      }
    }

    // 交错: 先 1 个复习暖身, 然后新词和复习穿插
    const merged: QueueItem[] = [];
    const reviewCopy = [...review];
    const freshCopy = [...fresh];
    // 复习词先各放一个
    if (reviewCopy.length) merged.push(reviewCopy.shift()!);
    while (freshCopy.length || reviewCopy.length) {
      if (freshCopy.length) merged.push(freshCopy.shift()!);
      // 每个新词后面塞一个复习 (如果有)
      if (reviewCopy.length) merged.push(reviewCopy.shift()!);
    }
    return merged;
  }

  const current = queue[idx];

  // 评分 (大人模式) — 写入 SRS, 推进下一张
  const handleRate = (rating: Rating) => {
    if (!profile || !current) return;
    submitReview(profile.id, current.word.id, rating, 'flashcard');
    bumpSession(profile.id, {
      [current.isNew ? 'new_count' : 'review_count']: 0, // 占位, 真正累加在下面
    });
    // 正确累加
    bumpOne(profile.id, current.isNew, rating !== 'again');
    if (rating !== 'again') setRightCount((c) => c + 1);
    goNext();
  };

  // 孩子模式: 看完卡片 → 进入游戏 → 游戏完成算"good"
  const handleGameDone = () => {
    if (!profile || !current) return;
    submitReview(profile.id, current.word.id, 'good', 'game_pop');
    bumpOne(profile.id, current.isNew, true);
    setRightCount((c) => c + 1);
    setTimeout(goNext, 1200); // 让孩子看完庆祝动画
  };

  const goNext = () => {
    if (idx + 1 >= queue.length) {
      setStage('done');
    } else {
      setIdx((i) => i + 1);
      setStage('card');
    }
  };

  // —— 渲染 ——
  if (!profile) return <div className="min-h-screen grid place-items-center text-zinc-400">加载中…</div>;

  if (queue.length === 0 || stage === 'done') {
    return <DoneView right={rightCount} total={queue.length} child={profile.role === 'child'} onHome={() => router.push('/')} />;
  }

  const isChild = profile.role === 'child';
  const ttsRate = profile.settings.tts_rate ?? 0.9;
  const ttsVoice = profile.settings.tts_voice;

  return (
    <div className={isChild ? 'min-h-screen theme-child' : 'min-h-screen'}>
      {/* 进度条 */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-zinc-100">
        <div className="max-w-md mx-auto px-5 py-3 flex items-center gap-3">
          <button onClick={() => router.push('/')} className="p-1 text-zinc-400">
            <Home className="w-5 h-5" />
          </button>
          <div className="flex-1 h-2 rounded-full bg-zinc-100 overflow-hidden">
            <motion.div
              className="h-full bg-purple-500"
              animate={{ width: `${((idx) / queue.length) * 100}%` }}
            />
          </div>
          <span className="text-xs text-zinc-400 tabular-nums">
            {idx + 1}/{queue.length}
          </span>
        </div>
      </div>

      <div className="max-w-md mx-auto px-5 py-6">
        {/* 新词标记 */}
        {current.isNew && (
          <div className="mb-3 flex justify-center">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              isChild ? 'bg-purple-200 text-purple-700' : 'bg-emerald-100 text-emerald-700'
            }`}>
              {isChild ? '✨ 新朋友' : '新词'}
            </span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {stage === 'card' && (
            <motion.div
              key={`card-${idx}`}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
            >
              <WordCard
                word={current.word}
                mode={profile.role}
                rate={ttsRate}
                voiceURI={ttsVoice}
                testMode={!current.isNew}
                onRate={isChild ? undefined : handleRate}
                onNext={isChild ? () => setStage('game') : undefined}
              />

              {/* 孩子看完卡的引导 */}
              {isChild && (
                <p className="text-center text-sm text-purple-500 mt-3 animate-pulse">
                  👆 点「下一个」开始拼词游戏
                </p>
              )}

              {/* 大人模式的"跳过" */}
              {!isChild && (
                <button
                  onClick={() => {
                    submitReview(profile.id, current.word.id, 'again', 'flashcard');
                    bumpOne(profile.id, current.isNew, false);
                    goNext();
                  }}
                  className="w-full mt-3 py-2 text-sm text-zinc-400"
                >
                  跳过 (算作"不会")
                </button>
              )}
            </motion.div>
          )}

          {stage === 'game' && (
            <motion.div
              key={`game-${idx}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="text-center text-purple-600 font-bold mb-3">
                🎮 把字母点出来拼出这个单词!
              </p>
              <LexiPopGame
                word={current.word}
                rate={ttsRate}
                voiceURI={ttsVoice}
                onSolved={handleGameDone}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function bumpOne(userId: string, isNew: boolean, correct: boolean): void {
  const s = getSessionToday(userId);
  bumpSession(userId, {
    new_count: s.new_count + (isNew ? 1 : 0),
    review_count: s.review_count + (isNew ? 0 : 1),
    correct_count: s.correct_count + (correct ? 1 : 0),
    wrong_count: s.wrong_count + (correct ? 0 : 1),
    xp_gained: s.xp_gained + (correct ? (isNew ? 10 : 5) : 0),
  });
}

// —— 完成页 ——
function DoneView({ right, total, child, onHome }: { right: number; total: number; child: boolean; onHome: () => void }) {
  const pct = total ? Math.round((right / total) * 100) : 0;
  return (
    <div className={`min-h-screen grid place-items-center ${child ? 'theme-child' : ''}`}>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center px-8"
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6, repeat: 2 }}
          className="text-8xl mb-4"
        >
          {pct >= 80 ? '🏆' : pct >= 50 ? '🎉' : '💪'}
        </motion.div>
        <h1 className="text-3xl font-extrabold text-zinc-800">
          {child ? '太棒了!' : '今日完成'}
        </h1>
        <p className="mt-2 text-zinc-500">
          答对 <span className="font-bold text-purple-600">{right}</span> / {total} 个
        </p>
        <p className="mt-1 text-sm text-zinc-400">
          {child
            ? pct >= 80 ? '你是单词小达人! ⭐' : '继续加油, 你可以的!'
            : `正确率 ${pct}%`}
        </p>

        <button
          onClick={onHome}
          className="mt-8 px-10 py-4 rounded-2xl bg-purple-600 text-white font-bold text-lg active:scale-95"
        >
          回到首页
        </button>
      </motion.div>
    </div>
  );
}
