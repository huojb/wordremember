'use client';

import { useEffect } from 'react';
import { getActiveProfile } from '@/lib/storage';

/** 根据当前角色给 body 挂上主题 class */
export function ThemeBody() {
  useEffect(() => {
    const apply = () => {
      const p = getActiveProfile();
      document.body.classList.toggle('theme-child', p?.role === 'child');
    };
    apply();
    window.addEventListener('storage', apply);
    window.addEventListener('lexi-profile-change', apply);
    return () => {
      window.removeEventListener('storage', apply);
      window.removeEventListener('lexi-profile-change', apply);
      document.body.classList.remove('theme-child');
    };
  }, []);
  return null;
}