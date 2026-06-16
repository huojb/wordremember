'use client';

// ============================================================
// ProfileSwitcher — 家庭内账号切换
// 爸爸可切换到自己 / 查看女儿账号(只读仪表盘)
// 切换后写入当前 activeProfileId (Zustand), 全应用据此渲染 parent/child 主题
// ============================================================

import { motion } from 'framer-motion';
import { Check, Users, Eye } from 'lucide-react';
import type { Profile } from '@/types';
import { useAppStore } from '@/stores/app';
import { cn } from '@/lib/utils';

interface ProfileSwitcherProps {
  profiles: Profile[];          // 家庭内全部 profile
  className?: string;
}

export function ProfileSwitcher({ profiles, className }: ProfileSwitcherProps) {
  const activeId = useAppStore((s) => s.activeProfileId);
  const viewAs = useAppStore((s) => s.viewAsChildId);  // parent 切到"查看孩子"
  const setActive = useAppStore((s) => s.setActiveProfile);
  const setViewAs = useAppStore((s) => s.setViewAs);

  const me = profiles.find((p) => p.id === activeId) ?? profiles[0];
  if (!me) return null;

  const children = profiles.filter((p) => p.role === 'child');

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-2 text-sm text-zinc-500">
        <Users className="w-4 h-4" /> 家庭成员
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* 我自己 */}
        <ProfileTile
          profile={me}
          active={!viewAs}
          onClick={() => setViewAs(null)}
        />

        {/* 孩子账号: 爸爸点击 = 切换到"查看孩子" */}
        {children.map((c) => (
          <ProfileTile
            key={c.id}
            profile={c}
            active={viewAs === c.id}
            viewing={me.role === 'parent' && viewAs === c.id}
            onClick={() => {
              if (me.role === 'parent') {
                setViewAs(c.id);          // 爸爸: 进入查看模式
              } else {
                setActive(c.id);           // (一般不会发生, 孩子看不到这个组件)
              }
            }}
          />
        ))}
      </div>

      {me.role === 'parent' && viewAs && (
        <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
          <Eye className="w-3.5 h-3.5" />
          正在以「查看」模式浏览 {children.find((c) => c.id === viewAs)?.name} 的进度
          (只读)
        </div>
      )}
    </div>
  );
}

function ProfileTile({
  profile, active, viewing, onClick,
}: {
  profile: Profile;
  active: boolean;
  viewing?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex items-center gap-3 p-3 rounded-2xl border-2 transition text-left',
        active
          ? 'border-purple-400 bg-purple-50'
          : 'border-zinc-200 bg-white hover:border-zinc-300',
      )}
    >
      <div className="text-3xl">{profile.avatar ?? '🙂'}</div>
      <div className="min-w-0">
        <p className="font-semibold text-zinc-800 truncate">{profile.name}</p>
        <p className="text-xs text-zinc-500">
          {profile.role === 'parent' ? '家长' : '孩子'}
          {viewing && ' · 查看中'}
        </p>
      </div>
      {active && (
        <motion.div
          layoutId="active-profile"
          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-purple-500 rounded-full grid place-items-center"
        >
          <Check className="w-3 h-3 text-white" />
        </motion.div>
      )}
    </button>
  );
}
