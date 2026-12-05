import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ContentLanguage } from '@/types';

interface LanguageState {
  /** Language for the support pathways and their activities (the rest of the app is English). */
  content: ContentLanguage;
  setContent: (l: ContentLanguage) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      content: 'en',
      setContent: (content) => set({ content }),
    }),
    { name: 'brainhealth-language', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
