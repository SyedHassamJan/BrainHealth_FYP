import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/api';
import { profileKeys } from '@/hooks/profile';
import type { GuardianAccess, GuardianPermissionKey, PrivacyOverview } from '@/types';

export const guardianKeys = {
  access: ['guardian', 'me'] as const,
  privacy: ['privacy', 'me'] as const,
};

/** The patient's guardian link: account status, invite code, what is shared, and observations. */
export function useGuardianAccess() {
  return useQuery({
    queryKey: guardianKeys.access,
    queryFn: async () => (await api.get<GuardianAccess>('/guardian/me')).data,
  });
}

export function useCreateGuardianInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => (await api.post<{ code: string; expiresAt: string; emailedTo: string }>('/guardian/me/invite')).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: guardianKeys.access }),
  });
}

export function useSetGuardianPermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (permissions: GuardianPermissionKey[]) =>
      (await api.put<{ permissions: GuardianPermissionKey[] }>('/guardian/me/permissions', { permissions })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guardianKeys.access });
      queryClient.invalidateQueries({ queryKey: guardianKeys.privacy });
    },
  });
}

export function useRemoveGuardianAccess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => (await api.delete<{ removed: boolean }>('/guardian/me/access')).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: guardianKeys.access });
      queryClient.invalidateQueries({ queryKey: guardianKeys.privacy });
      queryClient.invalidateQueries({ queryKey: profileKeys.me });
    },
  });
}

/** Every sharing decision (consent) and who has accessed the patient's records. */
export function usePrivacy() {
  return useQuery({
    queryKey: guardianKeys.privacy,
    queryFn: async () => (await api.get<PrivacyOverview>('/privacy/my')).data,
  });
}
