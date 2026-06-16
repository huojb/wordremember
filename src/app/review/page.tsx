'use client';

// ============================================================
// 复习页 — 只练到期词
// 家长: 闪卡 / 选择 / 听力 / 拼写 轮换
// 孩子: 卡片 + LexiPop 游戏
// ============================================================

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home } from 'lucide-react';
import { WordCard } from '@/components/WordCard';
import { LexiPopGame } from '@/components/child/LexiPopGame';
import { ChoiceQuiz } from '@/components/parent/ChoiceQuiz';
import { SpellingQuiz } from '@/components/parent/SpellingQuiz';

import {
  getAllProgressForUser,
  submitReview,
  bumpSession,
  getSessionToday,
} from '@/lib/storage';
import { getWordsForRole } from '@/lib/words';
import { isDue } from '@/lib/srs';
import { useProfileGate, GateLoading } from '@/hooks/useProfileGate';
import type { Word, Rating } from '@/types';

type ChildStage = 'card' | 'game';
type ParentMode = 'flashcard' | 'choice' | 'listening' | 'spelling';

interface QueueItem {
  word: Word;
}

export default function ReviewPage() {
  const router = useRouter();
  const { status, profile } = useProfileGate();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [wordPool, setWordPool] = useState<Word[]>([]);
  const [idx, setIdx] = useState(0);
  const [childStage, setChildStage] = useState<ChildStage>('card');
  const [rightCount, setRightCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const words = getWordsForRole(profile.role);
    const progressMap = new Map(
      getAllProgressForUser(profile.id).map((pr) => [pr.word_id, pr]),
    );
    const now = new Date();
    const due = words
      .filter((w) => {
        const pr = progressMap.get(w.id);
        return pr && pr.status !== 'new' && isDue(pr, now);
      })
      .sort((a, b) => b.difficulty - a.difficulty)
      .map((word) => ({ word }));

    setWordPool(words);
    setQueue(due);
    setDone(due.length === 0);
  }, [profile]);

  const current = queue[idx];
  const isChild = profile?.role === 'child';
  const parentMode: ParentMode = ['flashcard', 'choice', 'listening', 'spelling'][
    idx % 4
  ] as ParentMode;

  const bumpOne = useCallback((userId: string, correct: boolean) => {
    const s = getSessionToday(userId);
    bumpSession(userId, {
      new_count: s.new_count,
      review_count: s.review_count + 1,
      correct_count: s.correct_count + (correct ? 1 : 0),
      wrong_count: s.wrong_count + (correct ? 0 : 1),
      xp_gained: s.xp_gained + (correct ? 5 : 0),
    });
  }, []);

  const finishItem = useCallback(
    (rating: Rating) => {
      if (!profile || !current) return;
      submitReview(profile.id, current.word.id, rating, 'flashcard');
      bumpOne(profile.id, rating !== 'again');
      if (rating !== 'again') setRightCount((c) => c + 1);
      if (idx + 1 >= queue.length) {
        setDone(true);
      } else {
        setIdx((i) => i + 1);
        setChildStage('card');
      }
    },
    [profile, current, idx, queue.length, bumpOne],
  );

  const handleQuizAnswer = (correct: boolean) => {
    finishItem(correct ? 'good' : 'again');
  };

  const handleGameDone = () => {
    if (!profile || !current) return;
    submitReview(profile.id, current.word.id, 'good', 'game_pop');
    bumpOne(profile.id, true);
    setRightCount((c) => c + 1);
    setTimeout(() => {
      if (idx + 1 >= queue.length) {
        setDone(true);
      } else {
        setIdx((i) => i + 1);
        setChildStage('card');
      }
    }, 1200);
  };

  if (status !== 'ready' || !profile) return <GateLoading />;

  if (done) {
    const empty = queue.length === 0;
    return (
      <div className={`min-h-screen grid place-items-center ${isChild ? 'theme-child' : ''}`}>
        <div className="text-center px-8">
          <div className="text-7xl mb-4">{empty ? '✨' : '🎯'}</div>
          <h1 className="text-2xl font-extrabold text-zinc-800">
            {empty ? '暂无到期复习' : '复习完成!'}
          </h1>
          <p className="mt-2 text-zinc-500">
            {empty
              ? '今天的复习都完成了, 去学新词吧!'
              : `答对 ${rightCount} / ${queue.length} 个`}
          </p>
          <button
            onClick={() => router.push(empty ? '/learn' : '/')}
            className="mt-8 px-10 py-4 rounded-2xl bg-purple-600 text-white font-bold active:scale-95"
          >
            {empty ? '去学新词' : '回到首页'}
          </button>
        </div>
      </div>
    );
  }

  const ttsRate = profile.settings.tts_rate ?? 0.9;
  const ttsVoice = profile.settings.tts_voice;

  return (
    <div className={isChild ? 'min-h-screen theme-child' : 'min-h-screen'}>
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-zinc-100">
        <div className="max-w-md mx-auto px-5 py-3 flex items-center gap-3">
          <button onClick={() => router.push('/')} className="p-1 text-zinc-400">
            <Home className="w-5 h-5" />
          </button>
          <div className="flex-1 h-2 rounded-full bg-zinc-100 overflow-hidden">
            <motion.div
              className="h-full bg-indigo-500"
              animate={{ width: `${(idx / queue.length) * 100}%` }}
            />
          </div>
          <span className="text-xs text-zinc-400 tabular-nums">
            {idx + 1}/{queue.length}
          </span>
        </div>
      </div>

      <div className="max-w-md mx-auto px-5 py-6">
        {!isChild && (
          <p className="text-center text-xs text-zinc-400 mb-3">
            模式: {modeLabel(parentMode)} · 空格发音 · 1-4 评分 · F 翻面
          </p>
        )}

        <AnimatePresence mode="wait">
          {isChild ? (
            childStage === 'card' ? (
              <motion.div key={`c-${idx}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <WordCard
                  word={current.word}
                  mode="child"
                  rate={ttsRate}
                  voiceURI={ttsVoice}
                  testMode
                  onNext={() => setChildStage('game')}
                />
                <p className="text-center text-sm text-purple-500 mt-3 animate-pulse">
                  👆 点「下一个」开始拼词游戏
                </p>
              </motion.div>
            ) : (
              <motion.div key={`g-${idx}`} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <LexiPopGame
                  word={current.word}
                  rate={ttsRate}
                  voiceURI={ttsVoice}
                  onSolved={handleGameDone}
                />
              </motion.div>
            )
          ) : parentMode === 'flashcard' ? (
            <motion.div key={`f-${idx}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <WordCard
                word={current.word}
                mode="parent"
                rate={ttsRate}
                voiceURI={ttsVoice}
                testMode
                onRate={finishItem}
              />
            </motion.div>
          ) : parentMode === 'spelling' ? (
            <motion.div key={`s-${idx}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <SpellingQuiz
                word={current.word}
                rate={ttsRate}
                voiceURI={ttsVoice}
                onAnswer={handleQuizAnswer}
              />
            </motion.div>
          ) : (
            <motion.div key={`q-${idx}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <ChoiceQuiz
                word={current.word}
                pool={wordPool}
                rate={ttsRate}
                voiceURI={ttsVoice}
                listenFirst={parentMode === 'listening'}
                onAnswer={handleQuizAnswer}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function modeLabel(mode: ParentMode): string {
  const labels: Record<ParentMode, string> = {
    flashcard: '闪卡',
    choice: '选择',
    listening: '听力',
    spelling: '拼写',
  };
  return labels[mode];
}