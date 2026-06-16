'use client';

// ============================================================
// 设置页 — 发音语速 / 声音选择 / 每日目标
// ============================================================

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, Volume2 } from 'lucide-react';
import { getActiveProfile, updateProfile } from '@/lib/storage';
import { useTTS } from '@/hooks/useTTS';
import type { Profile } from '@/types';

export default function SettingsPage() {
  const router = useRouter();
  const { speak, englishVoices, supported } = useTTS();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [rate, setRate] = useState(0.9);
  const [voiceURI, setVoiceURI] = useState<string | undefined>();
  const [goal, setGoal] = useState(15);

  useEffect(() => {
    const p = getActiveProfile();
    if (!p) {
      router.replace('/');
      return;
    }
    setProfile(p);
    setRate(p.settings.tts_rate ?? 0.9);
    setVoiceURI(p.settings.tts_voice);
    setGoal(p.daily_goal);
  }, [router]);

  if (!profile) return <div className="min-h-screen grid place-items-center text-zinc-400">加载中…</div>;

  const save = () => {
    updateProfile(profile.id, {
      daily_goal: goal,
      settings: { ...profile.settings, tts_rate: rate, tts_voice: voiceURI, new_per_day: goal },
    });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="flex items-center gap-3 px-5 pt-8 pb-4 max-w-md mx-auto">
        <Link href="/" className="p-2 text-zinc-400">
          <Home className="w-5 h-5" />
        </Link>
        <h1 className="font-bold text-zinc-800">设置 — {profile.name}</h1>
      </header>

      <div className="max-w-md mx-auto px-5 pb-24 space-y-5">
        {/* 发音语速 */}
        <Section title="🔊 发音">
          {!supported && (
            <p className="text-sm text-red-500 mb-3">⚠️ 你的浏览器不支持语音合成</p>
          )}
          <label className="block text-sm text-zinc-600 mb-2">
            语速: <span className="font-bold text-purple-600">{rate.toFixed(1)}x</span>
          </label>
          <input
            type="range"
            min={0.5}
            max={1.3}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full accent-purple-600 mb-3"
          />
          <button
            onClick={() => speak('Hello, this is how I sound.', { rate, voiceURI })}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-100 text-purple-700 text-sm font-medium active:scale-95"
          >
            <Volume2 className="w-4 h-4" /> 试听
          </button>

          {englishVoices.length > 1 && (
            <>
              <label className="block text-sm text-zinc-600 mt-4 mb-2">选择声音</label>
              <select
                value={voiceURI ?? ''}
                onChange={(e) => setVoiceURI(e.target.value || undefined)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-sm"
              >
                <option value="">默认</option>
                {englishVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </>
          )}
        </Section>

        {/* 每日目标 */}
        <Section title="🎯 每日目标">
          <label className="block text-sm text-zinc-600 mb-2">
            每天学 <span className="font-bold text-purple-600">{goal}</span> 个新词
          </label>
          <div className="flex gap-2">
            {[8, 10, 12, 15, 20, 30].map((g) => (
              <button
                key={g}
                onClick={() => setGoal(g)}
                className={`flex-1 py-2 rounded-xl text-sm font-bold transition ${
                  goal === g ? 'bg-purple-600 text-white' : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </Section>

        <button
          onClick={save}
          className="w-full py-4 rounded-2xl bg-purple-600 text-white font-bold active:scale-95"
        >
          保存
        </button>

        <p className="text-center text-xs text-zinc-400 pt-4">
          词星球 LexiPlanet · 本地版本<br />
          数据存在本机, 清除浏览器数据会丢失进度
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-5">
      <h2 className="font-bold text-zinc-700 mb-3">{title}</h2>
      {children}
    </div>
  );
}
