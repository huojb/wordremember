// ============================================================
// 全局类型定义 (与 DB schema 对齐)
// ============================================================

export type Role = 'parent' | 'child';

export interface Family {
  id: string;
  name: string;
  family_code: string;
  created_at: string;
}

export interface Profile {
  id: string;
  auth_user_id: string | null;
  family_id: string;
  role: Role;
  name: string;
  avatar: string | null;        // emoji or url
  daily_goal: number;
  xp: number;
  coins: number;
  settings: ProfileSettings;
  interests: string[];
  created_at: string;
}

export interface ProfileSettings {
  tts_voice?: string;           // SpeechSynthesisVoice.voiceURI
  tts_rate?: number;            // 0.5 - 1.5
  tts_pitch?: number;
  theme?: 'auto' | 'light' | 'dark' | 'child' | 'parent';
  reminder_time?: string;       // "19:30"
  new_per_day?: number;         // 每日新词数
  keyboard_shortcuts?: boolean;
  child_theme?: 'planet' | 'forest' | 'ocean';
}

export interface Example {
  en: string;
  zh: string;
  audio_url?: string | null;
}

export interface Word {
  id: string;
  word: string;
  phonetic: string | null;
  simple_meaning_zh: string;
  detailed_meaning_zh: string;
  examples: Example[];
  synonyms: string[];
  antonyms: string[];
  collocations: string[];
  etymology: string | null;
  grade_or_level: string;       // 'grade_1' | 'cet4' | ...
  theme: string | null;
  difficulty: number;           // 1-5
  image_url: string | null;
  image_prompt: string | null;
  is_active: boolean;
}

export type WordStatus = 'new' | 'learning' | 'review' | 'mastered';

export interface UserWordProgress {
  id: string;
  user_id: string;
  word_id: string;
  family_id: string;
  status: WordStatus;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  last_reviewed: string | null;
  next_review: string;
  correct_count: number;
  wrong_count: number;
  last_rating: number | null;
  review_history: ReviewRecord[];
  updated_at: string;
}

export interface ReviewRecord {
  at: string;
  rating: number;               // 0-5
  mode: PracticeMode;
}

// SRS 评分等级 (Anki 风格四按钮, 内部映射到 0-5)
export type Rating = 'again' | 'hard' | 'good' | 'easy';

export interface StudySession {
  id: string;
  user_id: string;
  session_date: string;
  new_count: number;
  review_count: number;
  correct_count: number;
  wrong_count: number;
  duration_sec: number;
  xp_gained: number;
}

export type PracticeMode =
  | 'flashcard'
  | 'choice'
  | 'listening'
  | 'spelling'
  | 'game_pop'        // 孩子游戏: 字母拼词
  | 'game_match'      // 孩子游戏: 图词匹配
  | 'game_listen'     // 孩子游戏: 听音选图
  | 'game_story';     // 孩子游戏: 故事填空

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'streak' | 'mastery' | 'collection' | 'special';
}

// SRS 引擎产出
export interface SrsUpdate {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  status: WordStatus;
  next_review: string;          // ISO
}

// 每日会话调度结果
export interface DueQueue {
  newWords: Word[];
  reviewWords: { word: Word; progress: UserWordProgress }[];
}
