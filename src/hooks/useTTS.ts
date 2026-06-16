'use client';

// ============================================================
// useTTS — 浏览器 Web Speech API 封装
// 功能: 列出英语声音 / 选择声音 / 调节语速 / 播放
// 离线可用 (系统本地声音), 零依赖, 零成本
// ============================================================

import { useCallback, useEffect, useState } from 'react';

export interface UseTTSReturn {
  speak: (text: string, opts?: { rate?: number; voiceURI?: string }) => void;
  stop: () => void;
  speaking: boolean;
  supported: boolean;
  voices: SpeechSynthesisVoice[];
  englishVoices: SpeechSynthesisVoice[];
}

export function useTTS(): UseTTSReturn {
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setSupported(true);

    const load = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length) setVoices(v);
    };
    load();
    // Chrome 异步加载声音
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('en'),
  );

  const speak = useCallback(
    (text: string, opts?: { rate?: number; voiceURI?: string }) => {
      if (!supported || !text) return;
      window.speechSynthesis.cancel(); // 打断上一次

      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = opts?.rate ?? 0.9;
      u.pitch = 1;

      if (opts?.voiceURI) {
        const v = voices.find((x) => x.voiceURI === opts.voiceURI);
        if (v) u.voice = v;
      } else {
        // 默认挑一个英语声音
        const preferred =
          englishVoices.find((v) => /female|samantha|google us/i.test(v.name)) ||
          englishVoices[0];
        if (preferred) u.voice = preferred;
      }

      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    },
    [supported, voices, englishVoices],
  );

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return { speak, stop, speaking, supported, voices, englishVoices };
}
