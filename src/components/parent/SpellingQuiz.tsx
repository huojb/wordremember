'use client';

import { useState } from 'react';
import { Volume2, Check, X } from 'lucide-react';
import type { Word } from '@/types';
import { useTTS } from '@/hooks/useTTS';
import { cn } from '@/lib/utils';

interface SpellingQuizProps {
  word: Word;
  rate?: number;
  voiceURI?: string;
  onAnswer: (correct: boolean) => void;
}

export function SpellingQuiz({ word, rate = 0.9, voiceURI, onAnswer }: SpellingQuizProps) {
  const { speak } = useTTS();
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const check = () => {
    if (submitted) return;
    const correct = input.trim().toLowerCase() === word.word.toLowerCase();
    setSubmitted(true);
    onAnswer(correct);
  };

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-lg">
      <p className="text-xs font-medium text-zinc-400 mb-2">✍️ 拼写练习</p>

      <div className="text-center mb-6">
        <p className="text-2xl font-bold text-zinc-800">{word.simple_meaning_zh}</p>
        <button
          onClick={() => speak(word.word, { rate, voiceURI })}
          className="mt-3 inline-flex items-center gap-1.5 text-sm text-purple-600"
        >
          <Volume2 className="w-4 h-4" /> 听发音提示
        </button>
      </div>

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && check()}
        placeholder="输入英文单词…"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={submitted}
        className={cn(
          'w-full px-4 py-4 rounded-2xl border-2 text-lg font-mono text-center outline-none transition',
          submitted
            ? input.trim().toLowerCase() === word.word.toLowerCase()
              ? 'border-green-400 bg-green-50'
              : 'border-red-400 bg-red-50'
            : 'border-zinc-200 focus:border-purple-400',
        )}
      />

      {submitted ? (
        <div className="mt-4 text-center">
          {input.trim().toLowerCase() === word.word.toLowerCase() ? (
            <p className="text-green-600 font-medium flex items-center justify-center gap-1">
              <Check className="w-4 h-4" /> 拼写正确!
            </p>
          ) : (
            <p className="text-red-600 font-medium flex items-center justify-center gap-1">
              <X className="w-4 h-4" /> 正确答案: <span className="font-mono">{word.word}</span>
            </p>
          )}
        </div>
      ) : (
        <button
          onClick={check}
          disabled={!input.trim()}
          className="w-full mt-4 py-3 rounded-xl bg-zinc-900 text-white font-medium disabled:opacity-40 active:scale-95"
        >
          确认
        </button>
      )}
    </div>
  );
}