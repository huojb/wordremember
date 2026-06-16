'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import type { Word } from '@/types';
import { useTTS } from '@/hooks/useTTS';
import { cn } from '@/lib/utils';

interface ChoiceQuizProps {
  word: Word;
  pool: Word[];
  rate?: number;
  voiceURI?: string;
  /** 是否先听发音再选 (听力模式) */
  listenFirst?: boolean;
  onAnswer: (correct: boolean) => void;
}

export function ChoiceQuiz({
  word,
  pool,
  rate = 0.9,
  voiceURI,
  listenFirst = false,
  onAnswer,
}: ChoiceQuizProps) {
  const { speak } = useTTS();

  const options = useMemo(() => {
    const distractors = pool
      .filter((w) => w.id !== word.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((w) => w.simple_meaning_zh);
    const all = [...distractors, word.simple_meaning_zh];
    return all.sort(() => Math.random() - 0.5);
  }, [word, pool]);

  const play = () => speak(word.word, { rate, voiceURI });

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-lg">
      <p className="text-xs font-medium text-zinc-400 mb-2">
        {listenFirst ? '🎧 听力选择' : '📝 释义选择'}
      </p>

      {listenFirst ? (
        <div className="text-center mb-6">
          <button
            onClick={play}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-purple-100 text-purple-700 font-bold active:scale-95"
          >
            <Volume2 className="w-5 h-5" /> 播放发音
          </button>
          <p className="text-sm text-zinc-500 mt-3">听完后选择正确的中文释义</p>
        </div>
      ) : (
        <div className="text-center mb-6">
          <h2 className="text-4xl font-bold text-zinc-900">{word.word}</h2>
          {word.phonetic && (
            <p className="text-sm text-zinc-500 mt-1 font-mono">{word.phonetic}</p>
          )}
          <button
            onClick={play}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-purple-600"
          >
            <Volume2 className="w-4 h-4" /> 发音
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2">
        {options.map((opt) => (
          <motion.button
            key={opt}
            whileTap={{ scale: 0.98 }}
            onClick={() => onAnswer(opt === word.simple_meaning_zh)}
            className={cn(
              'w-full py-4 px-4 rounded-2xl border-2 border-zinc-200 text-left',
              'font-medium text-zinc-800 hover:border-purple-300 hover:bg-purple-50 active:scale-95 transition',
            )}
          >
            {opt}
          </motion.button>
        ))}
      </div>
    </div>
  );
}