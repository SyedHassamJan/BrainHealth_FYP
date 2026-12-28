import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/controls';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { useSignUp } from '@/hooks/auth';
import { getErrorMessage } from '@/lib/errors';
import { signUpSchema, type SignUpFormValues } from '@/schemas/auth';
import { useIntroStore } from '@/store/introStore';

export default function SignUpScreen() {
  const router = useRouter();
  const signUp = useSignUp();
  // Filled in from the introduction, and still theirs to change here.
  const introName = useIntroStore.getState().draft.name.trim();
  const { control, handleSubmit } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: introName, email: '', password: '', confirmPassword: '', acceptTerms: false },
  });

  // The account can't sign in until the emailed code is entered.
  const submit = handleSubmit((v) =>
    signUp.mutate(
      { name: v.name, email: v.email, password: v.password, acceptTerms: v.acceptTerms },
      { onSuccess: (r) => router.replace({ pathname: '/verify-email', params: { email: r.email } }) },
    ),
  );

  return (
    <AuthShell title="Let's get you started" subtitle="Create your private space. It only takes a minute.">
      <View className="gap-5">
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <TextField
              label="What should we call you?"
              placeholder="Your name"
              autoComplete="name"
              textContentType="name"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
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
              placeholder="Choose a password"
              hint="At least 8 characters, with a capital letter and a number."
              secure
              autoCapitalize="none"
              textContentType="newPassword"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <TextField
              label="Repeat password"
              placeholder="Type it once more"
              secure
              autoCapitalize="none"
              textContentType="newPassword"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="acceptTerms"
          render={({ field, fieldState }) => (
            <View className="gap-2">
              <Checkbox
                checked={field.value}
                onChange={field.onChange}
                label="I understand BrainHealth is a support tool, not a replacement for professional care, and that if my messages suggest I may be in danger, a therapist I am working with may be told so they can check in."
              />
              <Text variant="small">
                Please note: to reply and to notice the tone of what you write, BrainHealth sends your chat messages and written entries to outside AI services (Groq for chat replies, Hugging Face for emotion and language signals). They are not sent with your name or email. Camera and voice check-ins are analysed on BrainHealth&apos;s own server, and the camera is optional: you can switch it off in Profile, Privacy and sharing. Ticking the box means you agree to this.
              </Text>
              {fieldState.error ? (
                <Text variant="small" className="text-support-ink">
                  {fieldState.error.message}
                </Text>
              ) : null}
            </View>
          )}
        />

        {signUp.isError ? (
          <Text variant="small" className="text-support-ink">
            {getErrorMessage(signUp.error)}
          </Text>
        ) : null}

        <Button title="Create my account" loading={signUp.isPending} onPress={submit} />

        <View className="flex-row items-center justify-center gap-2 pt-2">
          <Text variant="small">Already have an account?</Text>
          <Link href="/sign-in" asChild>
            <Pressable accessibilityRole="link" hitSlop={10}>
              <Text variant="small" className="text-primary-strong">
                Sign in
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </AuthShell>
  );
}
