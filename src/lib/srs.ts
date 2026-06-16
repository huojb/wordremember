// ============================================================
// SRS 引擎 — 简化版 SM-2 算法
// 参考: Piotr Wozniak, SuperMemo SM-2 (1987)
// 纯函数, 无副作用, 双端共享, 易测试
// ============================================================

import type {
  Rating,
  SrsUpdate,
  UserWordProgress,
  WordStatus,
} from '@/types';

// Rating 四按钮 -> SM-2 的 q (0-5) 分
// q < 3 视为答错, 重置 repetitions
export const RATING_TO_Q: Record<Rating, number> = {
  again: 0,   // 完全忘记
  hard: 3,    // 想起来了但很费劲
  good: 4,    // 正常回忆起来
  easy: 5,    // 秒答
};

export const RATING_LABEL: Record<Rating, string> = {
  again: '不会',
  hard: '困难',
  good: '良好',
  easy: '简单',
};

export const RATING_LABELS: Record<Rating, { zh: string; hint: string }> = {
  again: { zh: '不会', hint: '完全忘记' },
  hard:  { zh: '困难', hint: '想起来了但很费劲' },
  good:  { zh: '良好', hint: '正常回忆起来' },
  easy:  { zh: '简单', hint: '秒答, 毫不费力' },
};

const MIN_EASE = 1.3;
const MAX_EASE = 3.0;
const DAY_MS = 24 * 60 * 60 * 1000;

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

/**
 * SM-2 核心算法
 *
 * @param progress 当前单词的进度状态 (新词可用 createInitialProgress)
 * @param rating   用户这次评分
 * @returns 更新后的 { ease_factor, interval_days, repetitions, status, next_review }
 */
export function sm2(
  progress: Pick<
    UserWordProgress,
    'ease_factor' | 'interval_days' | 'repetitions'
  >,
  rating: Rating,
  now: Date = new Date(),
): SrsUpdate {
  const q = RATING_TO_Q[rating];
  let { ease_factor, interval_days, repetitions } = progress;

  if (q < 3) {
    // 答错: 重置重复次数, 当天/次日再练
    repetitions = 0;
    interval_days = rating === 'again' ? 0 : 1; // again 当天再出现, hard 隔一天
  } else {
    // 答对: 按 SM-2 间隔递增
    repetitions += 1;
    if (repetitions === 1) interval_days = 1;
    else if (repetitions === 2) interval_days = 3;
    else interval_days = Math.round(interval_days * ease_factor);

    // 难度系数动态调整 (hard 会拉低 ease, easy 会抬高)
    const delta =
      (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)); // SM-2 原公式
    ease_factor = clamp(ease_factor + delta, MIN_EASE, MAX_EASE);

    // hard 额外惩罚一下间隔 (Anki 风格, 防止间隔过长导致遗忘)
    if (rating === 'hard') interval_days = Math.max(1, Math.round(interval_days * 1.2 * 0.8));
  }

  // 上限保护: 单词最长 180 天再练 (避免太简单词永远不出现)
  interval_days = clamp(interval_days, 0, 180);

  const status: WordStatus = deriveStatus(repetitions, interval_days);

  const next = new Date(now.getTime() + interval_days * DAY_MS);

  return {
    ease_factor: round2(ease_factor),
    interval_days,
    repetitions,
    status,
    next_review: next.toISOString(),
  };
}

function deriveStatus(repetitions: number, interval: number): WordStatus {
  if (repetitions === 0) return 'learning';
  if (interval >= 21) return 'mastered';  // 3 周以上视为掌握
  return 'review';
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// 初始进度 (新词第一次见)
export function createInitialProgress(): Pick<
  UserWordProgress,
  'ease_factor' | 'interval_days' | 'repetitions' | 'status'
> {
  return {
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
    status: 'new',
  };
}

/**
 * 预览四次评分分别会产生的间隔 (UI 上展示)
 * "again → 0d, hard → 1d, good → 3d, easy → 7d"
 */
export function previewIntervals(
  progress: Pick<UserWordProgress, 'ease_factor' | 'interval_days' | 'repetitions'>,
): Record<Rating, number> {
  return {
    again: sm2(progress, 'again').interval_days,
    hard:  sm2(progress, 'hard').interval_days,
    good:  sm2(progress, 'good').interval_days,
    easy:  sm2(progress, 'easy').interval_days,
  };
}

/**
 * 计算保留率 (retention rate) 近似值
 * 基于指数遗忘模型 R = e^(-t/S), S 近似为 interval_days
 */
export function retentionRate(
  progress: Pick<UserWordProgress, 'last_reviewed' | 'interval_days'>,
  now: Date = new Date(),
): number {
  if (!progress.last_reviewed || progress.interval_days <= 0) return 0;
  const elapsedDays =
    (now.getTime() - new Date(progress.last_reviewed).getTime()) / DAY_MS;
  const S = Math.max(progress.interval_days, 1);
  return Math.round(Math.exp(-elapsedDays / S) * 100);
}

/**
 * 判断今日是否"已到复习时间"
 */
export function isDue(
  progress: Pick<UserWordProgress, 'next_review'>,
  now: Date = new Date(),
): boolean {
  return new Date(progress.next_review).getTime() <= now.getTime();
}
