import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { useAuth, useSignIn } from '@/hooks/auth';
import { getErrorMessage, isEmailNotVerified } from '@/lib/errors';
import { signInSchema, type SignInFormValues } from '@/schemas/auth';
import { useAuthStore } from '@/store/authStore';

export default function SignInScreen() {
  const { sessionExpired } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const signIn = useSignIn();
  const { control, handleSubmit, getValues } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: params.email ?? '', password: '' },
  });
  const unverified = signIn.isError && isEmailNotVerified(signIn.error);

  // Once shown, the "session ended" note has done its job.
  useEffect(() => () => useAuthStore.getState().clearSessionExpired(), []);

  return (
    <AuthShell title="Welcome back" subtitle="A calm place to check in with yourself. Take your time.">
      <View className="gap-5">
        {sessionExpired ? (
          <Card tone="lavender">
            <Text variant="small" className="text-ink">
              Your session ended, so we signed you out to keep your space private. Please sign in again.
            </Text>
          </Card>
        ) : null}

        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField
              label="Password"
              placeholder="Your password"
              secure
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              onSubmitEditing={() => void handleSubmit((v) => signIn.mutate(v))()}
              returnKeyType="go"
            />
          )}
        />

        {unverified ? (
          <Card tone="lavender" className="gap-3">
            <Text variant="small" className="text-ink">
              Please confirm your email first. We sent a 6-digit code when you created your account.
            </Text>
            <Button
              title="Enter my code"
              variant="soft"
              compact
              onPress={() => router.push({ pathname: '/verify-email', params: { email: getValues('email').trim().toLowerCase() } })}
            />
          </Card>
        ) : signIn.isError ? (
          <Text variant="small" className="text-support-ink">
            {signIn.error && (signIn.error as { response?: { status?: number } }).response?.status === 401
              ? "That email and password don't match. Please check them and try again."
              : getErrorMessage(signIn.error)}
          </Text>
        ) : null}

        <Button title="Sign in" loading={signIn.isPending} onPress={handleSubmit((v) => signIn.mutate(v))} />

        <View className="flex-row items-center gap-3">
          <View className="h-px flex-1 bg-line" />
          <Text variant="small">or</Text>
          <View className="h-px flex-1 bg-line" />
        </View>
        <GoogleButton />

        <Link href="/forgot-password" asChild>
          <Pressable accessibilityRole="link" hitSlop={10} className="items-center">
            <Text variant="small" className="text-primary-strong">
              Forgot your password?
            </Text>
          </Pressable>
        </Link>

        <View className="flex-row items-center justify-center gap-2 pt-2">
          <Text variant="small">New here?</Text>
          <Link href="/sign-up" asChild>
            <Pressable accessibilityRole="link" hitSlop={10}>
              <Text variant="small" className="text-primary-strong">
                Create an account
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </AuthShell>
  );
}
