import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { useResendVerification, useVerifyEmail } from '@/hooks/auth';
import { getErrorMessage } from '@/lib/errors';
import { verifyEmailSchema, type VerifyEmailFormValues } from '@/schemas/auth';

/**
 * New accounts confirm their email with the 6-digit code we send (15 minutes,
 * a few tries). Until then the account can't sign in: this keeps out made-up
 * addresses and makes sure password resets reach the right person.
 */
export default function VerifyEmailScreen() {
  const router = useRouter();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const { control, handleSubmit } = useForm<VerifyEmailFormValues>({ resolver: zodResolver(verifyEmailSchema), defaultValues: { code: '' } });
  const submit = handleSubmit((v) => verify.mutate({ email, code: v.code }));

  if (verify.isSuccess) {
    return (
      <AuthShell title="Email confirmed" subtitle="Thank you. Your account is ready.">
        <View className="gap-5">
          <Card tone="primary">
            <Text variant="body">{verify.data.message}</Text>
          </Card>
          <Button title="Sign in" onPress={() => router.replace({ pathname: '/sign-in', params: { email } })} />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Check your email" subtitle={`We sent a 6-digit code to ${email || 'your email address'}. It expires in 15 minutes.`}>
      <View className="gap-5">
        <Controller
          control={control}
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
              onSubmitEditing={() => void submit()}
              returnKeyType="go"
            />
          )}
        />
        {verify.isError ? (
          <Text variant="small" className="text-support-ink">
            {getErrorMessage(verify.error)}
          </Text>
        ) : null}
        <Button title="Confirm my email" loading={verify.isPending} disabled={!email} onPress={submit} />
        <Button title="Send me a new code" variant="ghost" loading={resend.isPending} disabled={!email} onPress={() => resend.mutate(email)} />
        {resend.isSuccess ? <Text variant="small">{resend.data.message}</Text> : null}
        {resend.isError ? (
          <Text variant="small" className="text-support-ink">
            {getErrorMessage(resend.error)}
          </Text>
        ) : null}
        <Text variant="small">Can&apos;t find it? Check your spam or junk folder.</Text>
        <Button title="Back to sign in" variant="ghost" onPress={() => router.replace('/sign-in')} />
      </View>
    </AuthShell>
  );
}
