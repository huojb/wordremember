// ============================================================
// Seeding 脚本 — 把 data/*.json 灌进 Supabase 的 words 表
// 用法:
//   1) cp .env.example .env.local  填入 SUPABASE_URL / SERVICE_ROLE_KEY
//   2) npm run seed
//
// 数据来源建议 (公开 JSON, 商用请确认 license):
//   - 孩子词: 人教版 PEP 小学词汇, 可从 GitHub 搜 "PEP english words json"
//   - CET-4/6: skywind3000/ECDICT 或 mahavivo/english-wordlists
// ============================================================

import { createClient } from '@supabase/supabase-js';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('❌ 请先设置 NEXT_PUBLIC_SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
});

interface SeedWord {
  word: string;
  phonetic: string;
  simple_meaning_zh: string;
  detailed_meaning_zh: string;
  examples: { en: string; zh: string; audio_url?: string | null }[];
  synonyms?: string[];
  antonyms?: string[];
  collocations?: string[];
  etymology?: string | null;
  grade_or_level: string;
  theme?: string | null;
  difficulty: number;
  image_prompt?: string | null;
  image_url?: string | null;
}

async function main() {
  const files = readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
  console.log(`📦 发现 ${files.length} 个数据文件: ${files.join(', ')}`);

  let total = 0;
  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8')) as SeedWord[];
    console.log(`➡️  ${file}: ${raw.length} 词`);

    // upsert: 用 (word, grade_or_level) 唯一键去重
    const { data, error } = await supabase
      .from('words')
      .upsert(raw, { onConflict: 'word,grade_or_level' })
      .select('id');

    if (error) {
      console.error(`   ❌ ${file} 失败:`, error.message);
      continue;
    }
    total += data?.length ?? 0;
    console.log(`   ✅ 写入 ${data?.length ?? 0} 词`);
  }

  console.log(`\n🎉 完成, 共 ${total} 词`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
