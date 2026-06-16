// ============================================================
// 全局应用状态 (Zustand)
// 极简: 只放"当前活动 profile" + "家长查看哪个孩子" + 主题
// 单词数据 / 进度走 TanStack Query + IndexedDB, 不放这里
// ============================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AppState {
  activeProfileId: string | null;
  viewAsChildId: string | null;   // parent 查看某个孩子 (只读)
  theme: 'parent' | 'child';

  setActiveProfile: (id: string) => void;
  setViewAs: (childId: string | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeProfileId: null,
      viewAsChildId: null,
      theme: 'parent',

      setActiveProfile: (id) => set({ activeProfileId: id, theme: 'parent', viewAsChildId: null }),
      setViewAs: (childId) =>
        set({
          viewAsChildId: childId,
          theme: childId ? 'child' : 'parent',
        }),
      reset: () => set({ activeProfileId: null, viewAsChildId: null, theme: 'parent' }),
    }),
    { name: 'lexiplanet-app' },
  ),
);
