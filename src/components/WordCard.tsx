'use client';

// ============================================================
// WordCard — 核心单词卡
// 双端共用: 通过 `mode` prop 切换孩子版(亮色+emoji+图片) / 大人版(信息密集)
// 功能: 发音(IPA + TTS) / 简义 / 详解 / 例句(可播放) / 翻面动画
// ============================================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, RotateCcw, ChevronRight } from 'lucide-react';
import type { Word } from '@/types';
import { useTTS } from '@/hooks/useTTS';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { cn } from '@/lib/utils';

interface WordCardProps {
  word: Word;
  mode: 'parent' | 'child';
  /** 语速 0.5-1.5 */
  rate?: number;
  /** 选定的声音 voiceURI */
  voiceURI?: string;
  /** 点击"下一步" */
  onNext?: () => void;
  /** 评分 (复习模式用) */
  onRate?: (rating: 'again' | 'hard' | 'good' | 'easy') => void;
  /** 是否处于"答题前隐藏释义"状态 (复习时先考再翻面) */
  testMode?: boolean;
  /** 外部触发翻面 (键盘 F) */
  flipSignal?: number;
  className?: string;
}

export function WordCard({
  word,
  mode,
  rate = 0.9,
  voiceURI,
  onNext,
  onRate,
  testMode = false,
  flipSignal,
  className,
}: WordCardProps) {
  const { speak, speaking } = useTTS();
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setFlipped(false);
  }, [word.id]);

  useEffect(() => {
    if (flipSignal !== undefined && flipSignal > 0) setFlipped(true);
  }, [flipSignal]);

  // testMode 下, 默认隐藏释义, 用户主动翻面查看
  const reveal = testMode ? flipped : true;

  const isChild = mode === 'child';

  const playWord = () => speak(word.word, { rate, voiceURI });

  useKeyboardShortcuts({
    enabled: !isChild && !!onRate,
    onSpeak: playWord,
    onFlip: () => setFlipped(true),
    onRate,
  });
  const playExample = (en: string) => speak(en, { rate, voiceURI });

  return (
    <motion.div
      layout
      className={cn(
        'relative w-full rounded-3xl border shadow-lg overflow-hidden',
        isChild
          ? 'bg-gradient-to-br from-sky-100 to-purple-100 border-purple-200'
          : 'bg-white border-zinc-200',
        className,
      )}
    >
      {/* —— 头部: 单词 + 音标 + 发音 —— */}
      <div className="p-5 sm:p-7">
        {isChild && word.image_url && (
          <div className="text-center text-7xl mb-3">{word.image_url}</div>
        )}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              className={cn(
                'font-bold tracking-tight truncate',
                isChild ? 'text-4xl sm:text-5xl text-purple-700'
                        : 'text-3xl sm:text-4xl text-zinc-900',
              )}
            >
              {word.word}
            </h2>
            {word.phonetic && (
              <p className={cn(
                'mt-1 font-mono',
                isChild ? 'text-lg text-purple-500' : 'text-sm text-zinc-500',
              )}>
                {word.phonetic}
              </p>
            )}
            {word.theme && isChild && (
              <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-white/70 text-xs text-purple-600">
                {themeEmoji(word.theme)} {word.theme}
              </span>
            )}
          </div>

          <button
            onClick={playWord}
            aria-label="播放发音"
            className={cn(
              'shrink-0 grid place-items-center rounded-full transition active:scale-95',
              isChild
                ? 'w-14 h-14 bg-purple-500 text-white shadow-md hover:bg-purple-600'
                : 'w-12 h-12 bg-zinc-100 text-zinc-700 hover:bg-zinc-200',
              speaking && 'ring-4 ring-purple-300',
            )}
          >
            <Volume2 className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* —— 释义区 —— */}
      <div className="px-5 sm:px-7 pb-5 space-y-4">
        <AnimatePresence>
          {reveal ? (
            <motion.div
              key="meaning"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {/* 孩子版: 大字简义 + emoji; 大人版: 详细释义 */}
              <p className={cn(
                'leading-relaxed',
                isChild ? 'text-2xl font-semibold text-purple-800'
                        : 'text-base text-zinc-700',
              )}>
                {isChild ? word.simple_meaning_zh : word.detailed_meaning_zh}
              </p>

              {/* 大人版: 近反义 / 搭配 / 词源 */}
              {!isChild && (word.synonyms.length > 0 || word.collocations.length > 0) && (
                <div className="mt-3 space-y-1.5 text-sm text-zinc-600">
                  {word.synonyms.length > 0 && (
                    <p>近义: <span className="text-zinc-800">{word.synonyms.join(', ')}</span></p>
                  )}
                  {word.antonyms.length > 0 && (
                    <p>反义: <span className="text-zinc-800">{word.antonyms.join(', ')}</span></p>
                  )}
                  {word.collocations.length > 0 && (
                    <p>搭配: <span className="text-zinc-800">{word.collocations.join('; ')}</span></p>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.button
              key="hidden"
              onClick={() => setFlipped(true)}
              className="w-full py-6 rounded-2xl bg-black/5 text-zinc-500 flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> 点击查看释义
            </motion.button>
          )}
        </AnimatePresence>

        {/* —— 例句 —— */}
        {reveal && word.examples.length > 0 && (
          <ul className="space-y-2">
            {word.examples.slice(0, 3).map((ex, i) => (
              <li
                key={i}
                className={cn(
                  'rounded-2xl p-3 flex items-start gap-3',
                  isChild ? 'bg-white/70' : 'bg-zinc-50',
                )}
              >
                <button
                  onClick={() => playExample(ex.en)}
                  aria-label="播放例句"
                  className={cn(
                    'shrink-0 mt-0.5 grid place-items-center rounded-full',
                    isChild ? 'w-8 h-8 text-purple-500 hover:bg-purple-100'
                            : 'w-7 h-7 text-zinc-400 hover:bg-zinc-200',
                  )}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <p className={cn(
                    isChild ? 'text-base text-purple-900' : 'text-sm text-zinc-800',
                  )}>{ex.en}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{ex.zh}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* —— 底部操作 —— */}
      <div className="px-5 sm:px-7 pb-5">
        {onRate ? (
          // 复习评分四按钮
          <div className="grid grid-cols-4 gap-2">
            {([
              ['again', '不会', 'bg-red-500'],
              ['hard', '困难', 'bg-orange-500'],
              ['good', '良好', 'bg-green-500'],
              ['easy', '简单', 'bg-blue-500'],
            ] as const).map(([key, label, color]) => (
              <button
                key={key}
                onClick={() => onRate(key)}
                className={cn(
                  'py-3 rounded-xl text-white font-medium text-sm active:scale-95 transition',
                  color,
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : onNext ? (
          <button
            onClick={onNext}
            className={cn(
              'w-full py-3 rounded-xl font-medium flex items-center justify-center gap-1',
              isChild
                ? 'bg-purple-500 text-white hover:bg-purple-600'
                : 'bg-zinc-900 text-white hover:bg-zinc-800',
            )}
          >
            下一个 <ChevronRight className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </motion.div>
  );
}

function themeEmoji(theme: string): string {
  const map: Record<string, string> = {
    color: '🎨', family: '👨‍👩‍👧', school: '🏫', animal: '🐾',
    food: '🍎', emotion: '😊', body: '🧍', weather: '☀️', time: '⏰',
    sport: '⚽', job: '💼', nature: '🌿', transport: '🚗',
  };
  return map[theme] ?? '⭐';
}
