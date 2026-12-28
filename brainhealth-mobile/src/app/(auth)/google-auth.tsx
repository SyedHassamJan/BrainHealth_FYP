import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/feedback';
import { Text } from '@/components/ui/Text';

/**
 * Google sends the person back to brainhealth://google-auth. The sign-in
 * screen's Google button finishes the sign-in (it swaps the one-time code);
 * once signed in, the router moves on by itself. This screen only covers the
 * moment in between, and gives a way back if something went wrong.
 */
export default function GoogleAuthReturn() {
  const router = useRouter();
  const { error } = useLocalSearchParams<{ error?: string }>();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(t);
  }, []);

  if (error) {
    return (
      <AuthShell title="Not signed in" subtitle="This account can't use the app. Please sign in on the BrainHealth website instead.">
        <Button title="Back to sign in" onPress={() => router.replace('/sign-in')} />
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Signing you in" subtitle="Finishing Google sign-in.">
      <View className="gap-4">
        <LoadingState label="One moment…" />
        {slow ? (
          <>
            <Text variant="small">This is taking longer than usual.</Text>
            <Button title="Back to sign in" variant="ghost" onPress={() => router.replace('/sign-in')} />
          </>
        ) : null}
      </View>
    </AuthShell>
  );
}
