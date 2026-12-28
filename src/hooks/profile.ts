import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/api';
import { useAuthStore } from '@/store/authStore';
import { useIntroStore } from '@/store/introStore';
import type { GuardianLink, SetGuardianInput, UpdateProfileInput, UserProfile } from '@/types';

export const profileKeys = { me: ['profile'] as const };

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.me,
    queryFn: async () => (await api.get<UserProfile>('/user/profile')).data,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    // PATCH returns only the base user fields (no patient sub-profile), so refetch the full profile.
    mutationFn: async (input: UpdateProfileInput) => (await api.patch<Pick<UserProfile, 'id' | 'name' | 'email' | 'role'>>('/user/profile', input)).data,
    onSuccess: (updated) => {
      const user = useAuthStore.getState().user;
      if (user && updated.name) useAuthStore.getState().setUser({ ...user, name: updated.name });
      return queryClient.invalidateQueries({ queryKey: profileKeys.me });
    },
  });
}

export function useSetGuardian() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SetGuardianInput) => (await api.post<GuardianLink>('/user/guardian', input)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.me });
      queryClient.invalidateQueries({ queryKey: ['guardian'] });
    },
  });
}

/** Marks the guided tour as finished (or skipped) on the account, so it never repeats. */
export function useCompleteOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => (await api.post<{ onboardingCompletedAt: string }>('/user/onboarding/complete')).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileKeys.me }),
  });
}

/** Whether the optional camera input is on (default on until the profile says otherwise). */
export function useCameraEnabled(): boolean {
  return useProfile().data?.cameraAnalysisEnabled !== false;
}

/** Camera on/off. Off also deletes stored camera results on the server, and they stop counting at once. */
export function useSetCameraAnalysis() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enabled: boolean) =>
      (await api.patch<{ cameraAnalysisEnabled: boolean }>('/user/preferences', { cameraAnalysisEnabled: enabled })).data,
    onMutate: async (enabled) => {
      await queryClient.cancelQueries({ queryKey: profileKeys.me });
      const previous = queryClient.getQueryData<UserProfile>(profileKeys.me);
      if (previous) queryClient.setQueryData<UserProfile>(profileKeys.me, { ...previous, cameraAnalysisEnabled: enabled });
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(profileKeys.me, ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: profileKeys.me }),
  });
}

/** A JSON copy of everything stored about the patient. */
export function useExportData() {
  return useMutation({
    mutationFn: async () => (await api.get<Record<string, unknown>>('/user/me/export', { timeout: 60_000 })).data,
  });
}

/** Permanently deletes the account, then clears everything held on the phone and signs out. */
export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { password?: string; confirm: 'DELETE' }) => {
      await api.delete('/user/me', { data: input });
    },
    onSuccess: () => {
      queryClient.clear();
      const userId = useAuthStore.getState().user?.id;
      if (userId) useIntroStore.getState().forget(userId);
      useAuthStore.getState().logout();
    },
  });
}
