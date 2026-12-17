import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '../engine/types';

interface LangStore {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
}

export const useLang = create<LangStore>()(
  persist(
    (set) => ({
      lang: 'vi',
      setLang: (lang) => set({ lang }),
      toggleLang: () => set(s => ({ lang: s.lang === 'vi' ? 'en' : 'vi' })),
    }),
    { name: 'aea-lang-v1' },
  ),
);
