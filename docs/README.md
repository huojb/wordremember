# 词星球 LexiPlanet 🪐

亲子背单词 PWA — 爸爸高效数据驱动，女儿趣味游戏化。一套 SRS 引擎，两套皮肤。

> 状态：**本地版 MVP 已完成** — 开箱即用，无需 Supabase。内置 48 个小学词 + 48 个 CET-4 词，localStorage 持久化，PWA 可安装。

---

## 一、项目结构

```
wordremember/
├── supabase/migrations/
│   └── 0001_init.sql              # 全部表 + RLS + RPC (一次性建库)
├── data/                          # 词库 JSON (seeding 用)
│   ├── sample-pep.json            # 孩子词样例 (PEP 小学)
│   └── sample-cet4.json           # 成人词样例 (CET-4)
├── scripts/
│   └── seed.ts                    # 灌库脚本  npm run seed
├── public/
│   ├── manifest.webmanifest       # PWA 清单
│   ├── sw.js                      # Service Worker (离线)
│   └── icons/                     # 应用图标 (192/512)
├── src/
│   ├── types/index.ts             # 全局 TS 类型 (与 schema 对齐)
│   ├── lib/
│   │   ├── srs.ts                 # ⭐ SRS 引擎 (SM-2 简化版, 纯函数)
│   │   └── utils.ts               # cn() 等工具
│   ├── hooks/
│   │   └── useTTS.ts              # ⭐ Web Speech API 封装
│   ├── db/
│   │   └── indexeddb.ts           # Dexie 离线缓存层
│   ├── stores/
│   │   └── app.ts                 # Zustand: 当前 profile / 查看模式
│   ├── components/
│   │   ├── WordCard.tsx           # ⭐ 核心单词卡 (双端 mode 切换)
│   │   ├── ProfileSwitcher.tsx    # ⭐ 家庭账号切换
│   │   ├── PWARegister.tsx        # SW 注册
│   │   ├── child/
│   │   │   └── LexiPopGame.tsx    # ⭐ 孩子游戏: 气泡拼词
│   │   └── parent/
│   │       └── ParentDashboard.tsx # ⭐ 家长仪表盘
│   └── app/                       # Next.js App Router 页面
│       ├── (learn)/learn/         # 每日学习
│       ├── (review)/review/       # 复习
│       ├── (stats)/stats/         # 统计 (热力图/曲线)
│       ├── child/                 # 孩子主页 (星球地图)
│       ├── parent/                # 家长主页 (仪表盘)
│       ├── settings/              # 设置 (TTS/目标/主题)
│       └── onboarding/            # 首次注册: 建家庭/加孩子
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.mjs
└── .env.example
```

---

## 二、数据库 (Supabase / PostgreSQL)

### 表关系
```
families 1──n profiles    (一个家庭多个成员)
profiles 1──n user_word_progress  (每人独立 SRS 进度)
words    1──n user_word_progress
profiles 1──n study_sessions      (每日会话统计)
families 1──n custom_lists 1──n words  (自定义词单)
```

### 关键设计
- **`families.family_code`**：6 位码，孩子用 `PIN + 家庭码` 免密登录（不用记邮箱密码）。
- **`user_word_progress`**：SM-2 四件套 `ease_factor / interval_days / repetitions / next_review`，加 `status` 状态机和 `review_history` JSONB。
- **`family_id` 冗余到 progress / sessions**：RLS 用它判定家庭边界，避免连表查询。

### RLS 策略核心
| 角色 | words | 自己 progress | 家庭内他人 progress |
|---|---|---|---|
| parent | 读全部 | 读写 | **读**（看孩子进度） |
| child | 读全部 | 读写 | ❌ 不可见 |

通过 `current_profile()` (security definer) 取当前用户，避免 RLS 递归。

---

## 三、SRS 引擎 (`src/lib/srs.ts`)

简化版 SM-2，纯函数、可单测、双端共享：

```ts
const next = sm2(progress, 'good');
// => { ease_factor: 2.5, interval_days: 3, repetitions: 2, status: 'review', next_review: '...' }

previewIntervals(progress);
// => { again: 0d, hard: 1d, good: 3d, easy: 8d }   // 给用户预览
```

四按钮映射：`again=0(重置) / hard=3 / good=4 / easy=5`，q<3 重置重复次数。含 `retentionRate()`（指数遗忘模型）和 `isDue()`。

---

## 四、用户流程

### 🧑 爸爸流程（手机，高效数据驱动）
```
登录 → 看到 CET-4 词单 → 「今日学习」
   ↓
新词卡 (键盘空格播发音 / 翻面看详解) → 评分 4 按钮
   ↓
复习 (闪卡 + 选择 + 听力 + 拼写混合)
   ↓
结束 → 统计页 (遗忘曲线 / 热力图 / 最弱单词)
   ↓
切换到「查看女儿」→ 家长仪表盘 (完成度 / streak / 薄弱词 / 互动建议)
```
- 键盘快捷键：`空格`=播发音、`1/2/3/4`=评分、`F`=翻面。
- 可导出 CSV / Anki，自定义词单。

### 👧 女儿流程（平板，趣味游戏化）
```
4 位 PIN 登录 → 进入「星球地图」(已解锁/未解锁区域)
   ↓
点今日星球 → 任务: 10 个单词
   ↓
新词: 动画卡片 + emoji 图 + 听发音 → 立刻玩 LexiPop 气泡拼词
   ↓
答对: 撒花 + 音效 + 得 ⭐ + 星球升级
   ↓
集满 ⭐ → 解锁新区域 / 领徽章 / 喂养虚拟宠物
   ↓
全部完成 → 大庆祝动画 + 鼓励语
```
- 永远正面：点错只是气泡重置，不扣分不批评。
- 每天一个「故事关卡」：用今天学的词编小故事。

---

## 五、PWA + 离线策略

- **可安装**：`manifest.webmanifest` + 图标，iOS/Android 桌面图标。
- **离线优先**：
  1. `IndexedDB (Dexie)` 缓存 words + progress + sessions → **断网也能完整学习**。
  2. `Service Worker` 三层缓存：App Shell (StaleWhileRevalidate)、静态资源 (CacheFirst)、API (NetworkFirst 回退缓存)。
  3. 「本周单词包」：提前下载孩子本周要学的词包到 IndexedDB，出门无网络也能用。
- 答题进度先写 IndexedDB 的 outbox，联网后批量同步 Supabase。

---

## 六、从零跑起来

```bash
# 1. 装依赖
npm install

# 2. 跑起来 (本地版, 零配置)
npm run dev
# 浏览器打开 http://localhost:3000 → 首次进入走 onboarding

# 3. 生产构建 / PWA
npm run build && npm start
```

### 可选：接 Supabase 云端版
```bash
cp .env.example .env.local   # 填入 SUPABASE_URL / keys
# SQL Editor 粘贴 supabase/migrations/0001_init.sql
npm run seed                 # 需要 @supabase/supabase-js
```

### 已完成功能
- `/onboarding` — 创建爸爸 + 宝贝两个角色
- `/learn` — 每日新词 + 到期复习，SRS 四按钮评分
- `/review` — 纯复习；家长轮换闪卡/选择/听力/拼写；孩子走 LexiPop 游戏
- `/stats` — 热力图、薄弱词、成就徽章
- `/child` — 星球冒险地图
- `/parent` — 查看宝贝进度仪表盘
- `/settings` — TTS 语速、每日目标
- PWA — manifest + Service Worker + 应用图标

---

## 七、内容来源（替换 sample 数据）

| 词库 | 推荐来源 | license |
|---|---|---|
| 孩子词 PEP 1-6 | GitHub 搜 "PEP english vocabulary json" | 多为 MIT |
| CET-4/6 | `skywind3000/ECDICT`（最全，含音标+释义+例句） | MIT |
| 主题分类 | ECDICT 的 tag 字段 / `mahavivo/english-wordlists` | MIT |

直接把 ECDICT 导出成上面 JSON 格式即可灌库。
