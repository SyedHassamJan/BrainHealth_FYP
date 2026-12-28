import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useGoogleSignIn } from '@/hooks/auth';
import { GoogleSignInError, getErrorMessage } from '@/lib/errors';

/** "Continue with Google": opens Google in the system browser and comes back signed in. */
export function GoogleButton() {
  const google = useGoogleSignIn();
  const cancelled = google.error instanceof GoogleSignInError && google.error.cancelled;
  return (
    <View className="gap-2">
      <Button title="Continue with Google" variant="soft" loading={google.isPending} onPress={() => google.mutate()} />
      {google.isError && !cancelled ? (
        <Text variant="small" className="text-support-ink">
          {getErrorMessage(google.error)}
        </Text>
      ) : null}
    </View>
  );
}
