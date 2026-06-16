'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  isOnboarded,
  getActiveProfile,
  getProfiles,
  setOnboarded,
} from '@/lib/storage';
import { goTo } from '@/lib/nav';
import type { Profile, Role } from '@/types';

export type GateStatus = 'checking' | 'redirecting' | 'ready';

interface UseProfileGateOptions {
  requireRole?: Role;
  redirectIfWrongRole?: string;
}

export function useProfileGate(options?: UseProfileGateOptions) {
  const router = useRouter();
  const [status, setStatus] = useState<GateStatus>('checking');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    if (!isOnboarded()) {
      setStatus('redirecting');
      router.replace('/onboarding');
      const t = setTimeout(() => goTo('/onboarding'), 400);
      return () => clearTimeout(t);
    }

    const p = getActiveProfile();
    if (!p) {
      setOnboarded(false);
      setStatus('redirecting');
      goTo('/onboarding');
      return;
    }

    if (options?.requireRole && p.role !== options.requireRole) {
      setStatus('redirecting');
      const dest = options.redirectIfWrongRole ?? '/';
      router.replace(dest);
      const t = setTimeout(() => goTo(dest), 400);
      return () => clearTimeout(t);
    }

    setProfile(p);
    setAllProfiles(getProfiles());
    setStatus('ready');
  }, [router, options?.requireRole, options?.redirectIfWrongRole]);

  return { status, profile, allProfiles };
}

export function GateLoading({ text = '加载中…' }: { text?: string }) {
  return (
    <div className="min-h-screen grid place-items-center text-zinc-400">{text}</div>
  );
}