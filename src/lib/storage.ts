// ============================================================
// 本地存储层 (纯浏览器, 不依赖任何后端)
// 用 localStorage 持久化: profiles / 进度 / 会话记录 / 设置
// 换手机会丢数据 (已和用户确认接受), 但零成本零配置
// ============================================================

import type { Profile, UserWordProgress, StudySession, Rating, WordStatus } from '@/types';
import { sm2, isDue } from '@/lib/srs';

const KEYS = {
  profiles: 'lexi.profiles',
  activeId: 'lexi.activeId',
  progress: 'lexi.progress',    // { [userId_wordId]: UserWordProgress }
  sessions: 'lexi.sessions',    // { [userId_date]: StudySession }
  onboarded: 'lexi.onboarded',
} as const;

// —— 基础读写 ——
function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn('[LexiPlanet] localStorage 不可用, 进度无法保存');
  }
}

// —— Profiles ——
export function getProfiles(): Profile[] {
  return read<Profile[]>(KEYS.profiles, []);
}
export function saveProfiles(list: Profile[]): void {
  write(KEYS.profiles, list);
}
export function getActiveId(): string | null {
  return read<string | null>(KEYS.activeId, null);
}
export function setActiveId(id: string): void {
  write(KEYS.activeId, id);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('lexi-profile-change'));
  }
}
export function getActiveProfile(): Profile | null {
  const id = getActiveId();
  return getProfiles().find((p) => p.id === id) ?? null;
}
export function updateProfile(id: string, patch: Partial<Profile>): void {
  const list = getProfiles().map((p) => (p.id === id ? { ...p, ...patch } : p));
  saveProfiles(list);
}
export function isOnboarded(): boolean {
  return read<boolean>(KEYS.onboarded, false);
}
export function setOnboarded(v: boolean): void {
  write(KEYS.onboarded, v);
}

// —— Progress ——
function progressKey(userId: string, wordId: string): string {
  return `${userId}__${wordId}`;
}
function getAllProgress(): Record<string, UserWordProgress> {
  return read<Record<string, UserWordProgress>>(KEYS.progress, {});
}
export function getProgress(userId: string, wordId: string): UserWordProgress | null {
  return getAllProgress()[progressKey(userId, wordId)] ?? null;
}
export function getAllProgressForUser(userId: string): UserWordProgress[] {
  return Object.values(getAllProgress()).filter((p) => p.user_id === userId);
}

/** 今日到期的复习词数量 */
export function getDueCount(userId: string, now: Date = new Date()): number {
  return getAllProgressForUser(userId).filter(
    (p) => p.status !== 'new' && isDue(p, now),
  ).length;
}

/** 提交一次评分, 内部调 sm2 算法并写回 */
export function submitReview(
  userId: string,
  wordId: string,
  rating: Rating,
  mode: string,
): UserWordProgress {
  const all = getAllProgress();
  const key = progressKey(userId, wordId);
  const prev =
    all[key] ??
    ({
      id: key,
      user_id: userId,
      word_id: wordId,
      family_id: 'local',
      status: 'new' as WordStatus,
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
      last_reviewed: null,
      next_review: new Date().toISOString(),
      correct_count: 0,
      wrong_count: 0,
      last_rating: null,
      review_history: [],
      updated_at: new Date().toISOString(),
    } as UserWordProgress);

  const srs = sm2(prev, rating);
  const updated: UserWordProgress = {
    ...prev,
    ...srs,
    last_reviewed: new Date().toISOString(),
    last_rating: rating === 'again' ? 0 : rating === 'hard' ? 3 : rating === 'good' ? 4 : 5,
    correct_count: prev.correct_count + (rating === 'again' ? 0 : 1),
    wrong_count: prev.wrong_count + (rating === 'again' ? 1 : 0),
    review_history: [
      ...prev.review_history,
      { at: new Date().toISOString(), rating: rating === 'again' ? 0 : 3, mode: mode as never },
    ],
    updated_at: new Date().toISOString(),
  };
  all[key] = updated;
  write(KEYS.progress, all);
  return updated;
}

// —— Sessions ——
function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}
export function getSessionToday(userId: string): StudySession {
  const all = read<Record<string, StudySession>>(KEYS.sessions, {});
  const key = `${userId}__${todayStr()}`;
  return (
    all[key] ?? {
      id: key,
      user_id: userId,
      session_date: todayStr(),
      new_count: 0,
      review_count: 0,
      correct_count: 0,
      wrong_count: 0,
      duration_sec: 0,
      xp_gained: 0,
    }
  );
}
export function bumpSession(
  userId: string,
  patch: Partial<Pick<StudySession, 'new_count' | 'review_count' | 'correct_count' | 'wrong_count' | 'xp_gained'>>,
): void {
  const all = read<Record<string, StudySession>>(KEYS.sessions, {});
  const key = `${userId}__${todayStr()}`;
  const prev = all[key] ?? getSessionToday(userId);
  all[key] = { ...prev, ...patch, id: key, user_id: userId, session_date: todayStr() };
  write(KEYS.sessions, all);
}
export function getAllSessions(userId: string): StudySession[] {
  return Object.values(read<Record<string, StudySession>>(KEYS.sessions, {}))
    .filter((s) => s.user_id === userId)
    .sort((a, b) => a.session_date.localeCompare(b.session_date));
}

/** 计算 streak (连续学习天数) */
export function getStreak(userId: string): number {
  const sessions = getAllSessions(userId).filter(
    (s) => s.new_count + s.review_count > 0,
  );
  if (sessions.length === 0) return 0;
  // 从今天倒着数
  const dates = new Set(sessions.map((s) => s.session_date));
  let streak = 0;
  const d = new Date();
  // 如果今天还没学, 从昨天开始数 (streak 不应因"还没学"而归零)
  if (!dates.has(d.toISOString().slice(0, 10))) {
    d.setDate(d.getDate() - 1);
  }
  while (dates.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// —— 重置 (调试用) ——
export function resetAll(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
