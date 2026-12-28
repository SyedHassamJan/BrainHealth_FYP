import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { useForgotPassword, useResetPassword } from '@/hooks/auth';
import { getErrorMessage } from '@/lib/errors';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from '@/schemas/auth';

/**
 * Two calm steps: ask for a code, then set a new password with it. The code
 * is emailed (6 digits, 15 minutes, a few tries). The first reply is the same
 * whether or not the email has an account.
 */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const request = useForgotPassword();
  const reset = useResetPassword();

  const emailForm = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });
  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: '', password: '', confirmPassword: '' },
  });

  const sendCode = emailForm.handleSubmit((v) => request.mutate(v.email, { onSuccess: () => setEmail(v.email) }));
  const setNewPassword = resetForm.handleSubmit((v) => {
    if (!email) return;
    reset.mutate({ email, code: v.code, newPassword: v.password });
  });

  if (reset.isSuccess) {
    return (
      <AuthShell title="Password changed" subtitle="You're all set.">
        <View className="gap-5">
          <Card tone="primary">
            <Text variant="body">{reset.data.message}</Text>
          </Card>
          <Button title="Go to sign in" onPress={() => router.replace('/sign-in')} />
        </View>
      </AuthShell>
    );
  }

  if (!email) {
    return (
      <AuthShell title="Forgot your password?" subtitle="It happens. We'll email you a 6-digit code to set a new one.">
        <View className="gap-5">
          <Controller
            control={emailForm.control}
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
                onSubmitEditing={() => void sendCode()}
                returnKeyType="send"
              />
            )}
          />
          {request.isError ? (
            <Text variant="small" className="text-support-ink">
              {getErrorMessage(request.error)}
            </Text>
          ) : null}
          <Button title="Send me a code" loading={request.isPending} onPress={sendCode} />
          <BackToSignIn />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Check your email" subtitle={request.data?.message ?? 'Enter the code we sent you.'}>
      <View className="gap-5">
        <Controller
          control={resetForm.control}
          name="code"
          render={({ field, fieldState }) => (
            <TextField
              label="6-digit code"
              placeholder="123456"
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={6}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={resetForm.control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField
              label="New password"
              placeholder="At least 8 characters, a capital and a number"
              secure
              autoCapitalize="none"
              autoComplete="password-new"
              textContentType="newPassword"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={resetForm.control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <TextField
              label="Repeat new password"
              secure
              autoCapitalize="none"
              textContentType="newPassword"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              onSubmitEditing={() => void setNewPassword()}
              returnKeyType="go"
            />
          )}
        />
        {reset.isError ? (
          <Text variant="small" className="text-support-ink">
            {getErrorMessage(reset.error)}
          </Text>
        ) : null}
        <Button title="Set new password" loading={reset.isPending} onPress={setNewPassword} />
        <Button
          title="Didn't get it? Send a new code"
          variant="ghost"
          compact
          loading={request.isPending}
          onPress={() => request.mutate(email)}
        />
        <BackToSignIn />
      </View>
    </AuthShell>
  );
}

function BackToSignIn() {
  return (
    <Link href="/sign-in" asChild>
      <Pressable accessibilityRole="link" hitSlop={10} className="items-center pt-2">
        <Text variant="small" className="text-primary-strong">
          Back to sign in
        </Text>
      </Pressable>
    </Link>
  );
}
