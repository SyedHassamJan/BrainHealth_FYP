import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from '@/hooks/auth';

/**
 * Entry point, also where the router lands after a sign-in or sign-out. Signed
 * in: Home (everyone signed in is a patient). Signed out: the introduction,
 * which has its own way to sign-in. Someone whose session ran out did not choose
 * to leave, so they go straight to sign-in and its explanation.
 *
 * Not `<Redirect>`: that waits for a focus event, which never comes when this
 * screen mounts because the auth guard changed, leaving a blank screen.
 */
export default function Index() {
  const router = useRouter();
  const { isAuthenticated, sessionExpired } = useAuth();
  const target = isAuthenticated ? '/home' : sessionExpired ? '/sign-in' : '/welcome';
  useEffect(() => router.replace(target), [router, target]);
  return null;
}
