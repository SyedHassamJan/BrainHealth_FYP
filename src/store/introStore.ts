import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AgeRange, InterestId } from '@/lib/intro';

export interface IntroDraft {
  name: string;
  age: AgeRange | null;
  interests: InterestId[];
}

const emptyDraft: IntroDraft = { name: '', age: null, interests: [] };

interface IntroState {
  /**
   * Answers given before there is an account. Saved, because Android may close
   * the app while the person is in their email looking for the sign-up code.
   */
  draft: IntroDraft;
  /** Interests per account on this phone, so two people sharing it never see each other's. */
  interestsByUser: Record<string, InterestId[]>;
  setDraft: (patch: Partial<IntroDraft>) => void;
  toggleInterest: (id: InterestId) => void;
  /** On sign-in: keep the interests for this account and drop the rest of the draft. */
  claim: (userId: string) => void;
  /** Removes what is kept for an account ("Stop showing this", or the account was deleted). */
  forget: (userId: string) => void;
}

/** Age and interests are never sent to the server: they live in this phone's app storage only. */
export const useIntroStore = create<IntroState>()(
  persist(
    (set) => ({
      draft: emptyDraft,
      interestsByUser: {},
      setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
      toggleInterest: (id) =>
        set(({ draft }) => ({
          draft: {
            ...draft,
            interests: draft.interests.includes(id) ? draft.interests.filter((i) => i !== id) : [...draft.interests, id],
          },
        })),
      claim: (userId) =>
        set((s) => ({
          draft: emptyDraft,
          interestsByUser: s.draft.interests.length ? { ...s.interestsByUser, [userId]: s.draft.interests } : s.interestsByUser,
        })),
      forget: (userId) =>
        set((s) => ({ interestsByUser: Object.fromEntries(Object.entries(s.interestsByUser).filter(([id]) => id !== userId)) })),
    }),
    {
      name: 'brainhealth-intro',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ draft, interestsByUser }) => ({ draft, interestsByUser }),
    },
  ),
);
