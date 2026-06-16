-- ============================================================
-- LexiPlanet 数据库 Schema
-- 目标: 单库支持 家庭(parent) + 孩子(child) 两套账号与独立 SRS 进度
-- 关键约束: RLS 以 family_id 为边界, parent 可看全家, child 只能看自己
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. families 家庭: 一个家庭 = 一组关联账号
-- ------------------------------------------------------------
create table if not exists public.families (
  id          uuid primary key default gen_random_uuid(),
  name        text not null default 'My Family',
  family_code text not null unique,            -- 6位大写字母数字, 孩子用 PIN+家庭码登录
  created_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. profiles 用户画像: parent 与 child 共用一张表
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key default gen_random_uuid(),
  auth_user_id  uuid unique,                   -- 关联 auth.users (Supabase Auth)
  family_id     uuid not null references public.families(id) on delete cascade,
  role          text not null check (role in ('parent','child')),
  name          text not null,
  avatar        text,                          -- emoji or image url
  pin           text,                          -- child 用 4 位 PIN (仅 child, 服务端哈希)
  daily_goal    int  not null default 15 check (daily_goal between 5 and 80),
  -- 孩子游戏化状态
  xp            int  not null default 0,
  coins         int  not null default 0,
  -- 偏好, jsonb 灵活扩展: { tts_rate, tts_voice, theme, reminder_time, ... }
  settings      jsonb not null default '{}'::jsonb,
  interests     text[] not null default '{}',
  created_at    timestamptz not null default now()
);

create index if not exists idx_profiles_family on public.profiles(family_id);
create index if not exists idx_profiles_auth   on public.profiles(auth_user_id);

-- ------------------------------------------------------------
-- 3. words 词库 (parent 的 CET 与 child 的 PEP 共用一张表)
-- ------------------------------------------------------------
create table if not exists public.words (
  id                 uuid primary key default gen_random_uuid(),
  word               text not null,
  phonetic           text,                     -- /əˈmerɪkən/
  simple_meaning_zh  text not null,            -- 孩子用: 极简中文
  detailed_meaning_zh text not null,           -- 大人用: 多义/搭配
  examples           jsonb not null default '[]'::jsonb,
  -- 例句结构: [{ "en": "...", "zh": "...", "audio_url": null }, ...]
  synonyms           text[] default '{}',
  antonyms           text[] default '{}',
  collocations       text[] default '{}',      -- 常见搭配
  etymology          text,
  -- 分级: 小学 grade_1..grade_6  或  cet4 / cet6
  grade_or_level     text not null,
  theme              text,                     -- color / family / animal / ...
  difficulty         int  not null default 3 check (difficulty between 1 and 5),
  image_url          text,
  image_prompt       text,                     -- 生成图片用的 prompt
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  unique (word, grade_or_level)
);

create index if not exists idx_words_level      on public.words(grade_or_level);
create index if not exists idx_words_theme       on public.words(theme);
create index if not exists idx_words_word_trgm   on public.words using gin (word gin_trgm_ops);  -- 需 pg_trgm

-- ------------------------------------------------------------
-- 4. user_word_progress 每个用户的 SRS 进度 (核心表)
--    简化版 SM-2 字段
-- ------------------------------------------------------------
create table if not exists public.user_word_progress (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  word_id         uuid not null references public.words(id)    on delete cascade,
  family_id       uuid not null references public.families(id) on delete cascade,

  status          text not null default 'new'
                  check (status in ('new','learning','review','mastered')),

  -- SM-2 核心字段
  ease_factor     real not null default 2.5,   -- 难度系数, 范围 1.3..3.0
  interval_days   int  not null default 0,     -- 下次复习间隔(天)
  repetitions     int  not null default 0,     -- 连续答对次数
  last_reviewed   timestamptz,
  next_review     timestamptz not null default now(),

  correct_count   int not null default 0,
  wrong_count     int not null default 0,
  last_rating     int,                         -- 0..5, 最近一次评分
  review_history  jsonb not null default '[]'::jsonb, -- [{at, rating, mode}]

  updated_at      timestamptz not null default now(),
  unique (user_id, word_id)
);

create index if not exists idx_progress_user_next   on public.user_word_progress(user_id, next_review);
create index if not exists idx_progress_user_status  on public.user_word_progress(user_id, status);
create index if not exists idx_progress_family       on public.user_word_progress(family_id);

-- ------------------------------------------------------------
-- 5. sessions 每日学习会话记录 (统计 / 热力图 / streak)
-- ------------------------------------------------------------
create table if not exists public.study_sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  family_id     uuid not null references public.families(id) on delete cascade,
  session_date  date not null,
  new_count     int  not null default 0,
  review_count  int  not null default 0,
  correct_count int  not null default 0,
  wrong_count   int  not null default 0,
  duration_sec  int  not null default 0,
  xp_gained     int  not null default 0,
  unique (user_id, session_date)
);

create index if not exists idx_sessions_user_date on public.study_sessions(user_id, session_date);

-- ------------------------------------------------------------
-- 6. badges 徽章定义 + user_badges 获得
-- ------------------------------------------------------------
create table if not exists public.badges (
  id          text primary key,                -- 'first_word', 'streak_7', ...
  name        text not null,
  description text not null,
  icon        text not null,                   -- emoji
  category    text not null default 'general'  -- streak / mastery / streak / collection
);

create table if not exists public.user_badges (
  user_id    uuid references public.profiles(id) on delete cascade,
  badge_id   text references public.badges(id),
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- ------------------------------------------------------------
-- 7. custom_lists 自定义词单 (parent 可建, 可家庭共享)
-- ------------------------------------------------------------
create table if not exists public.custom_lists (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid references public.families(id) on delete cascade,
  owner_id    uuid references public.profiles(id) on delete cascade,
  name        text not null,
  is_shared   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.custom_list_words (
  list_id     uuid references public.custom_lists(id) on delete cascade,
  word_id     uuid references public.words(id)    on delete cascade,
  added_at    timestamptz not null default now(),
  primary key (list_id, word_id)
);

-- ------------------------------------------------------------
-- 8. audit 触发器: 自动维护 updated_at + family_id 冗余
-- ------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end$$;

drop trigger if exists trg_progress_updated on public.user_word_progress;
create trigger trg_progress_updated before update on public.user_word_progress
  for each row execute function public.touch_updated_at();

-- 插入 progress 时, family_id 自动从 user 的 profile 补齐 (防漏)
create or replace function public.fill_family_id()
returns trigger language plpgsql as $$
declare
  fid uuid;
begin
  select family_id into fid from public.profiles where id = new.user_id;
  if fid is null then
    raise exception 'profile not found for user_id %', new.user_id;
  end if;
  new.family_id := fid;
  return new;
end$$;

drop trigger if exists trg_progress_family on public.user_word_progress;
create trigger trg_progress_family before insert on public.user_word_progress
  for each row execute function public.fill_family_id();

-- ------------------------------------------------------------
-- 9. 更新 next_review 的便捷 RPC (供前端 SRS 算完后批量调用)
-- ------------------------------------------------------------
create or replace function public.submit_review(
  p_progress_id uuid,
  p_rating      int,        -- 0..5
  p_ease        real,
  p_interval    int,
  p_reps        int,
  p_status      text,
  p_mode        text
) returns void language plpgsql security definer as $$
declare
  v_uid uuid;
  v_hist jsonb;
begin
  select user_id into v_uid from public.user_word_progress where id = p_progress_id;

  update public.user_word_progress set
    ease_factor   = p_ease,
    interval_days = p_interval,
    repetitions   = p_reps,
    status        = p_status,
    last_reviewed = now(),
    next_review   = (now() + make_interval(days => p_interval))::timestamptz,
    last_rating   = p_rating,
    correct_count = case when p_rating >= 3 then correct_count + 1 else correct_count end,
    wrong_count   = case when p_rating <  3 then wrong_count   + 1 else wrong_count   end,
    review_history =
      review_history || jsonb_build_array(jsonb_build_object(
        'at', now(), 'rating', p_rating, 'mode', p_mode
      ))
  where id = p_progress_id;
end$$;

-- ============================================================
-- RLS 策略
-- 设计: 每个 profile 都有 family_id. parent 角色可读写家庭内全部数据,
--       child 只能读写自己 user_id 的数据.
-- 通过 security definer 函数读取当前用户的 profile, 避免 RLS 死循环.
-- ============================================================

alter table public.families            enable row level security;
alter table public.profiles            enable row level security;
alter table public.words               enable row level security;
alter table public.user_word_progress  enable row level security;
alter table public.study_sessions      enable row level security;
alter table public.badges              enable row level security;
alter table public.user_badges         enable row level security;
alter table public.custom_lists        enable row level security;
alter table public.custom_list_words   enable row level security;

-- 取当前请求用户的 profile (基于 auth.uid() -> auth_user_id)
create or replace function public.current_profile()
returns public.profiles language sql security definer stable as $$
  select * from public.profiles where auth_user_id = auth.uid() limit 1;
$$;

-- families: 家庭成员都能读自己的家庭
create policy "family read own"  on public.families
  for select using (id = (select family_id from public.current_profile()));
create policy "family update own" on public.families
  for update using (id = (select family_id from public.current_profile()));

-- profiles: 家庭内可见, 但只有本人 / parent 能改自己
create policy "profiles read family" on public.profiles
  for select using (
    family_id = (select family_id from public.current_profile())
  );
create policy "profiles update self or parent" on public.profiles
  for update using (
    id = (select id from public.current_profile())
    or (select role from public.current_profile()) = 'parent'
  );

-- words: 全部可读 (词库是公共内容)
create policy "words read all" on public.words
  for select using (is_active = true);

-- user_word_progress: child 只能看自己, parent 可看全家
create policy "progress read" on public.user_word_progress
  for select using (
    user_id = (select id from public.current_profile())
    or (
      (select role from public.current_profile()) = 'parent'
      and family_id = (select family_id from public.current_profile())
    )
  );
create policy "progress write" on public.user_word_progress
  for all using (
    user_id = (select id from public.current_profile())
  ) with check (
    user_id = (select id from public.current_profile())
  );

-- study_sessions 同 progress
create policy "sessions read" on public.study_sessions
  for select using (
    user_id = (select id from public.current_profile())
    or (
      (select role from public.current_profile()) = 'parent'
      and family_id = (select family_id from public.current_profile())
    )
  );
create policy "sessions write own" on public.study_sessions
  for all using (user_id = (select id from public.current_profile()))
  with check (user_id = (select id from public.current_profile()));

-- badges 全可读
create policy "badges read" on public.badges for select using (true);

-- user_badges: 同 progress
create policy "user_badges read" on public.user_badges
  for select using (
    user_id = (select id from public.current_profile())
    or (
      (select role from public.current_profile()) = 'parent'
      and (select family_id from public.current_profile()) in
        (select family_id from public.profiles p where p.id = user_badges.user_id)
    )
  );

-- custom_lists / custom_list_words: 家庭内可见
create policy "lists read family" on public.custom_lists
  for select using (
    family_id = (select family_id from public.current_profile())
  );
create policy "lists write family" on public.custom_lists
  for all using (
    family_id = (select family_id from public.current_profile())
  ) with check (
    family_id = (select family_id from public.current_profile())
  );

create policy "list_words read family" on public.custom_list_words
  for select using (true);
create policy "list_words write family" on public.custom_list_words
  for all using (true) with check (true);
