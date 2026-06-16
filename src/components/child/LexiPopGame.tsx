'use client';

// ============================================================
// LexiPop — 孩子专属小游戏: 气泡字母拼词
// 玩法: 屏幕上漂浮若干字母气泡, 孩子按顺序点出单词的拼写
//       听一遍发音 -> 看中文 -> 把字母点出来 -> 完成有撒花庆祝
// 这是 P0 必交付的 1 个小游戏; 后续 game_match/listen/story 同模式扩展
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Check, RefreshCw } from 'lucide-react';
import type { Word } from '@/types';
import { useTTS } from '@/hooks/useTTS';
import { cn } from '@/lib/utils';

interface LexiPopGameProps {
  word: Word;
  rate?: number;
  voiceURI?: string;
  onSolved?: () => void;        // 拼对一次回调 (走 SRS submit)
}

interface Bubble {
  id: number;
  char: string;
  x: number;                    // 0-100 %
  y: number;                    // 0-100 %
  vx: number;
  vy: number;
  size: number;
}

export function LexiPopGame({ word, rate = 0.85, voiceURI, onSolved }: LexiPopGameProps) {
  const { speak } = useTTS();
  const target = word.word.toLowerCase();
  const targetLetters = useMemo(() => target.split(''), [target]);

  const [picked, setPicked] = useState<number[]>([]); // bubble ids in order
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [wrong, setWrong] = useState(false);
  const [solved, setSolved] = useState(false);

  // 生成气泡: 正确字母 + 几个干扰字母
  useEffect(() => {
    const distractSet = 'aeioubcdfghjklmnpqrstvwxyz'.split('')
      .filter((c) => !targetLetters.includes(c));
    const distract = shuffle(distractSet).slice(0, Math.min(5, targetLetters.length));
    const all = shuffle([...targetLetters, ...distract]);

    const list: Bubble[] = all.map((char, i) => ({
      id: i,
      char,
      x: 10 + Math.random() * 80,
      y: 15 + Math.random() * 65,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      size: 56 + Math.random() * 16,
    }));
    setBubbles(list);
    setPicked([]);
    setSolved(false);
    setWrong(false);

    // 自动播一遍发音
    const t = setTimeout(() => speak(target, { rate, voiceURI }), 400);
    return () => clearTimeout(t);
  }, [target, targetLetters, rate, voiceURI, speak]);

  // 气泡漂浮动画 (rAF)
  useEffect(() => {
    if (solved) return;
    let raf = 0;
    const tick = () => {
      setBubbles((prev) =>
        prev.map((b) => {
          let { x, y, vx, vy } = b;
          x += vx; y += vy;
          if (x < 5 || x > 90) vx = -vx;
          if (y < 10 || y > 80) vy = -vy;
          return { ...b, x, y, vx, vy };
        }),
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [solved]);

  const pickedChars = picked
    .map((id) => bubbles.find((b) => b.id === id)?.char)
    .filter(Boolean) as string[];

  const handlePick = (b: Bubble) => {
    if (picked.includes(b.id) || solved) return;
    const nextIndex = picked.length;
    const expect = targetLetters[nextIndex];

    if (b.char === expect) {
      const next = [...picked, b.id];
      setPicked(next);
      speak(b.char, { rate: 1, voiceURI });
      if (next.length === targetLetters.length) {
        setSolved(true);
        setTimeout(() => speak(target, { rate, voiceURI }), 250);
        onSolved?.();
      }
    } else {
      // 点错: 震一下, 清空重来 (低难度, 不打击孩子)
      setWrong(true);
      setTimeout(() => {
        setWrong(false);
        setPicked([]);
      }, 500);
    }
  };

  const replay = () => {
    setPicked([]);
    setSolved(false);
    speak(target, { rate, voiceURI });
  };

  return (
    <div className={cn(
      'relative w-full rounded-3xl overflow-hidden select-none',
      'bg-gradient-to-b from-sky-200 via-cyan-100 to-teal-100',
      'min-h-[420px] transition',
      wrong && 'animate-pulse bg-red-100',
    )}>
      {/* 顶部任务条: 听发音 + 进度格子 */}
      <div className="absolute top-0 inset-x-0 z-10 p-4 flex items-center justify-between gap-3">
        <button
          onClick={() => speak(target, { rate, voiceURI })}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/80 text-purple-700 font-bold shadow active:scale-95"
        >
          <Volume2 className="w-4 h-4" /> 听一听
        </button>

        {/* 进度格子 */}
        <div className="flex gap-1.5">
          {targetLetters.map((c, i) => (
            <div
              key={i}
              className={cn(
                'w-8 h-10 grid place-items-center rounded-lg font-bold text-lg',
                i < pickedChars.length
                  ? 'bg-green-400 text-white'
                  : 'bg-white/60 text-zinc-400',
              )}
            >
              {i < pickedChars.length ? pickedChars[i] : ''}
            </div>
          ))}
        </div>
      </div>

      {/* 中文提示 */}
      <div className="absolute top-20 inset-x-0 text-center">
        <span className="inline-block px-4 py-1 rounded-full bg-white/70 text-purple-600 font-medium">
          {word.simple_meaning_zh}
        </span>
      </div>

      {/* 气泡区 */}
      <div className="absolute inset-0">
        {bubbles.map((b) => {
          const used = picked.includes(b.id);
          return (
            <motion.button
              key={b.id}
              onClick={() => handlePick(b)}
              animate={{ left: `${b.x}%`, top: `${b.y}%` }}
              transition={{ duration: 0.016, ease: 'linear' }}
              style={{ width: b.size, height: b.size }}
              className={cn(
                'absolute -ml-7 -mt-7 rounded-full grid place-items-center font-extrabold text-2xl',
                'bg-gradient-to-br from-white to-purple-50 text-purple-600 shadow-lg border-2 border-white',
                used && 'opacity-30 pointer-events-none',
              )}
            >
              {b.char.toUpperCase()}
            </motion.button>
          );
        })}
      </div>

      {/* 完成庆祝 */}
      <AnimatePresence>
        {solved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 grid place-items-center bg-black/30 backdrop-blur-sm"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.3, 1] }}
                className="text-7xl mb-2"
              >
                🎉
              </motion.div>
              <p className="text-3xl font-extrabold text-white drop-shadow">{target}</p>
              <p className="text-white/90 mt-1">{word.simple_meaning_zh}</p>
              <button
                onClick={replay}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white text-purple-700 font-bold active:scale-95"
              >
                <RefreshCw className="w-4 h-4" /> 再玩一次
              </button>
            </div>
            <Confetti />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 简易撒花: 12 个彩色小圆点从中心炸开
function Confetti() {
  const colors = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const dist = 120 + Math.random() * 80;
        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist,
              opacity: 0,
            }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-full"
            style={{ background: colors[i % colors.length] }}
          />
        );
      })}
    </div>
  );
}
