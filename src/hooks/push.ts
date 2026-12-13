import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Linking } from 'react-native';

import { useProfile } from '@/hooks/profile';
import { onNotificationTap, registerForPush } from '@/lib/push';

export const pushKeys = { status: ['push', 'status'] as const };

/**
 * Turns on push notifications for this phone once the welcome tour is over
 * (so the system permission prompt never interrupts it), once per app launch.
 * Profile → Privacy and sharing reads the same status.
 */
export function usePushStatus() {
  const profile = useProfile();
  const ready = !!profile.data?.onboardingCompletedAt;
  return useQuery({
    queryKey: pushKeys.status,
    queryFn: registerForPush,
    enabled: ready,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
}

/** Mounted once inside the signed-in app: registers and opens Notifications when one is tapped. */
export function PushRegistrar() {
  const router = useRouter();
  usePushStatus();
  useEffect(() => onNotificationTap(() => router.push('/notifications')), [router]);
  return null;
}

/** For a "denied" status: the person can only change it in the phone's settings. */
export const openPhoneSettings = () => Linking.openSettings();
