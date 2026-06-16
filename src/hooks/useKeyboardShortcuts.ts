'use client';

import { useEffect } from 'react';
import type { Rating } from '@/types';

interface ShortcutHandlers {
  onSpeak?: () => void;
  onFlip?: () => void;
  onRate?: (rating: Rating) => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  onSpeak,
  onFlip,
  onRate,
  enabled = true,
}: ShortcutHandlers) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        onSpeak?.();
      } else if (e.key === 'f' || e.key === 'F') {
        onFlip?.();
      } else if (onRate) {
        const map: Record<string, Rating> = {
          '1': 'again',
          '2': 'hard',
          '3': 'good',
          '4': 'easy',
        };
        const rating = map[e.key];
        if (rating) {
          e.preventDefault();
          onRate(rating);
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled, onSpeak, onFlip, onRate]);
}