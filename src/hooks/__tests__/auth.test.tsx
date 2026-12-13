import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import api from '@/api';
import { NotPatientError, getErrorMessage, isEmailNotVerified } from '@/lib/errors';
import { useAuthStore } from '@/store/authStore';

import { useGoogleSignIn, useSignIn, useSignUp } from '../auth';

jest.mock('@/api', () => ({ __esModule: true, default: { post: jest.fn(), get: jest.fn() } }));
jest.mock('@/lib/push', () => ({ unregisterPushToken: jest.fn() }));
jest.mock('expo-web-browser', () => ({ openAuthSessionAsync: jest.fn() }));
jest.mock('expo-linking', () => ({
  createURL: (path: string) => `brainhealth://${path}`,
  parse: (url: string) => ({ queryParams: Object.fromEntries(new URL(url.replace('brainhealth://', 'https://x/')).searchParams) }),
}));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const WebBrowser = require('expo-web-browser') as { openAuthSessionAsync: jest.Mock };
const post = api.post as jest.Mock;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>{children}</QueryClientProvider>
);

const auth = (role: string) => ({ id: 'u1', name: 'Someone', role, accessToken: 'access-1', refreshToken: 'refresh-1' });

beforeEach(() => {
  post.mockReset();
  useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, sessionExpired: false });
});

describe('the app is patient-only', () => {
  it('a patient signs in and the session is stored', async () => {
    post.mockResolvedValueOnce({ data: auth('PATIENT') });
    const { result } = await renderHook(() => useSignIn(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ email: 'A@Example.com ', password: 'x' });
    });
    expect(post).toHaveBeenCalledWith('/auth/signin', { email: 'a@example.com', password: 'x' });
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, accessToken: 'access-1', user: { role: 'PATIENT' } });
  });

  it.each(['THERAPIST', 'GUARDIAN', 'ADMIN'])('a %s is declined: no session is kept and the tokens are revoked server-side', async (role) => {
    post.mockResolvedValueOnce({ data: auth(role) }).mockResolvedValueOnce({ data: {} });
    const { result } = await renderHook(() => useSignIn(), { wrapper });

    await act(async () => {
      await expect(result.current.mutateAsync({ email: 'x@example.com', password: 'x' })).rejects.toBeInstanceOf(NotPatientError);
    });

    // nothing kept on the phone
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: false, user: null, accessToken: null, refreshToken: null });
    // and the session the server just created is signed out, using THAT session's own token
    expect(post).toHaveBeenNthCalledWith(2, '/auth/signout', undefined, { headers: { Authorization: 'Bearer access-1' } });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('still declines (and reports it kindly) if the revoke call itself fails', async () => {
    post.mockResolvedValueOnce({ data: auth('THERAPIST') }).mockRejectedValueOnce(new Error('offline'));
    const { result } = await renderHook(() => useSignIn(), { wrapper });
    await act(async () => {
      await expect(result.current.mutateAsync({ email: 'x@example.com', password: 'x' })).rejects.toBeInstanceOf(NotPatientError);
    });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('sign-up does not sign in: the email must be verified first', async () => {
    post.mockResolvedValueOnce({ data: { id: 'u1', email: 'x@example.com', verificationRequired: true } });
    const { result } = await renderHook(() => useSignUp(), { wrapper });
    let r: unknown;
    await act(async () => {
      r = await result.current.mutateAsync({ name: ' N ', email: ' X@Example.com', password: 'x', acceptTerms: true });
    });
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/auth/signup', { name: 'N', email: 'x@example.com', password: 'x', acceptTerms: true });
    expect(r).toMatchObject({ email: 'x@example.com', verificationRequired: true });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('recognises the "verify your email first" refusal', () => {
    const err = Object.assign(new Error('x'), { isAxiosError: true, response: { status: 403, data: { code: 'EMAIL_NOT_VERIFIED', message: 'verify' } } });
    expect(isEmailNotVerified(err)).toBe(true);
    expect(isEmailNotVerified(Object.assign(new Error('x'), { isAxiosError: true, response: { status: 403, data: { message: 'no' } } }))).toBe(false);
  });

  it('Google sign-in swaps the one-time code and applies the same patient gate', async () => {
    WebBrowser.openAuthSessionAsync.mockResolvedValueOnce({ type: 'success', url: 'brainhealth://google-auth?code=abc123' });
    post.mockResolvedValueOnce({ data: auth('PATIENT') });
    const { result } = await renderHook(() => useGoogleSignIn(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync();
    });
    expect(WebBrowser.openAuthSessionAsync.mock.calls[0][0]).toMatch(/\/auth\/google\/login\?client=mobile&redirect=brainhealth%3A%2F%2Fgoogle-auth$/);
    expect(post).toHaveBeenCalledWith('/auth/google/exchange', { code: 'abc123' });
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, user: { role: 'PATIENT' } });

    WebBrowser.openAuthSessionAsync.mockResolvedValueOnce({ type: 'success', url: 'brainhealth://google-auth?code=def456' });
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
    post.mockResolvedValueOnce({ data: auth('THERAPIST') }).mockResolvedValueOnce({ data: {} });
    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toBeInstanceOf(NotPatientError);
    });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('a cancelled Google sign-in changes nothing', async () => {
    WebBrowser.openAuthSessionAsync.mockResolvedValueOnce({ type: 'cancel' });
    const { result } = await renderHook(() => useGoogleSignIn(), { wrapper });
    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toMatchObject({ cancelled: true });
    });
    expect(post).not.toHaveBeenCalled();
  });

  it('the message points to the website and is shown by the shared error helper', () => {
    const msg = getErrorMessage(new NotPatientError());
    expect(msg).toMatch(/patients/i);
    expect(msg).toMatch(/website/i);
  });

  it('the store itself refuses to establish a non-patient session (defence in depth)', () => {
    useAuthStore.getState().signIn({ user: { id: 'u', name: 'T', role: 'THERAPIST' }, accessToken: 'a', refreshToken: 'r' });
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: false, user: null, accessToken: null });
  });
});
