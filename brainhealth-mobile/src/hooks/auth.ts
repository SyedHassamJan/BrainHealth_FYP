import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import api from '@/api';
import { API_URL } from '@/lib/config';
import { GoogleSignInError, NotPatientError } from '@/lib/errors';
import { unregisterPushToken } from '@/lib/push';
import { useAuthStore } from '@/store/authStore';
import { useIntroStore } from '@/store/introStore';
import type { AuthResponse, SignUpResult } from '@/types';

export interface SignInValues {
  email: string;
  password: string;
}
export interface SignUpValues extends SignInValues {
  name: string;
  /** The sign-up agreement (incl. external AI processing) was ticked; recorded as a consent on the server. */
  acceptTerms: boolean;
}

/**
 * The app is patient-only for now. If someone else signs in (therapist, guardian,
 * admin) we never keep their session: revoke the tokens the server just issued
 * and tell them, kindly, where to go.
 */
async function requirePatient(data: AuthResponse): Promise<AuthResponse> {
  if (data.role === 'PATIENT') return data;
  try {
    await api.post('/auth/signout', undefined, { headers: { Authorization: `Bearer ${data.accessToken}` } });
  } catch {
    // Best effort: we hold no token for them either way.
  }
  throw new NotPatientError();
}

function startSession(data: AuthResponse) {
  useAuthStore.getState().signIn({
    user: { id: data.id, name: data.name, role: data.role },
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  });
  useIntroStore.getState().claim(data.id);
}

export function useSignIn() {
  return useMutation({
    mutationFn: async (values: SignInValues) => {
      const res = await api.post<AuthResponse>('/auth/signin', {
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      return requirePatient(res.data);
    },
    onSuccess: startSession,
  });
}

/**
 * Registers a patient account. The server emails a 6-digit code and refuses
 * sign-in until it is entered (proves the address is real and theirs), so this
 * returns the email for the verify screen instead of a session.
 */
export function useSignUp() {
  return useMutation({
    mutationFn: async (values: SignUpValues) => {
      const email = values.email.trim().toLowerCase();
      const res = await api.post<SignUpResult>('/auth/signup', { name: values.name.trim(), email, password: values.password, acceptTerms: values.acceptTerms });
      return { ...res.data, email };
    },
  });
}

/** Confirms the email with the code from the sign-up email. */
export function useVerifyEmail() {
  return useMutation({
    mutationFn: async (input: { email: string; code: string }) =>
      (await api.post<{ message: string }>('/auth/verify-email', { email: input.email.trim().toLowerCase(), code: input.code.trim() })).data,
  });
}

/** Sends a fresh verification code (same reply whether or not one was needed). */
export function useResendVerification() {
  return useMutation({
    mutationFn: async (email: string) => (await api.post<{ message: string }>('/auth/resend-verification', { email: email.trim().toLowerCase() })).data,
  });
}

/** Where Google sends the person back to: brainhealth://google-auth (exp://…/--/google-auth in Expo Go). */
export const googleReturnUrl = () => Linking.createURL('google-auth');

/**
 * Google sign-in through the system browser. The API returns the person to the
 * app with a one-time code (never tokens in a URL), swapped here for a session.
 * Same patient-only rule as password sign-in. Needs the API's Google callback to
 * be reachable from the phone (an https URL registered with Google).
 */
export function useGoogleSignIn() {
  return useMutation({
    mutationFn: async () => {
      const returnUrl = googleReturnUrl();
      const start = `${API_URL}/auth/google/login?client=mobile&redirect=${encodeURIComponent(returnUrl)}`;
      const result = await WebBrowser.openAuthSessionAsync(start, returnUrl);
      if (result.type !== 'success') throw new GoogleSignInError('Google sign-in was cancelled.', true);
      const { queryParams } = Linking.parse(result.url);
      if (queryParams?.error === 'admin') throw new NotPatientError();
      const code = typeof queryParams?.code === 'string' ? queryParams.code : null;
      if (!code) throw new GoogleSignInError("Google sign-in didn't finish. Please try again.");
      const res = await api.post<AuthResponse>('/auth/google/exchange', { code });
      return requirePatient(res.data);
    },
    onSuccess: startSession,
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await unregisterPushToken(); // this phone stops getting the person's notifications
      try {
        await api.post('/auth/signout'); // invalidates the refresh token server-side
      } catch {
        // Offline or already expired: still sign out locally.
      }
    },
    onSettled: () => {
      useAuthStore.getState().logout();
      queryClient.clear(); // never leave one person's data in memory for the next
    },
  });
}

/** Convenience selector for screens. */
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  return { user, isAuthenticated, hasHydrated, sessionExpired };
}

/** Emails a 6-digit reset code. The reply is the same whether or not the account exists. */
export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => (await api.post<{ message: string }>('/auth/forgot-password', { email: email.trim().toLowerCase() })).data,
  });
}

/** Sets a new password with the emailed code. Every other session is signed out. */
export function useResetPassword() {
  return useMutation({
    mutationFn: async (input: { email: string; code: string; newPassword: string }) =>
      (await api.post<{ message: string }>('/auth/reset-password', { ...input, email: input.email.trim().toLowerCase(), code: input.code.trim() })).data,
  });
}
