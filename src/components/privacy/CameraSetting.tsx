import { Camera } from 'lucide-react-native';
import { Switch, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { IconBubble } from '@/components/ui/feedback';
import { Text } from '@/components/ui/Text';
import { useCameraEnabled, useSetCameraAnalysis } from '@/hooks/profile';
import { getErrorMessage } from '@/lib/errors';
import { useAppTheme } from '@/theme/ThemeProvider';

/**
 * The camera is an optional input. Off: the camera check-in is unavailable,
 * stored camera results are deleted, and the camera carries no weight in the
 * risk indicator (the other inputs are rebalanced as if it was never used).
 */
export function CameraSetting() {
  const { colors } = useAppTheme();
  const enabled = useCameraEnabled();
  const set = useSetCameraAnalysis();

  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-4">
        <IconBubble icon={Camera} tone="lavender" />
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong">Camera check-ins</Text>
          <Text variant="small">{enabled ? 'On. A photo can be one of your screening inputs.' : 'Off. The camera is not used and does not count.'}</Text>
        </View>
        <Switch
          accessibilityLabel="Camera check-ins"
          value={enabled}
          disabled={set.isPending}
          onValueChange={(v) => set.mutate(v)}
          trackColor={{ true: colors.primary, false: colors.line }}
          thumbColor={colors.surface}
        />
      </View>
      <Text variant="small">
        A camera cannot reliably tell how someone feels inside, so it is optional. Turning it off also deletes any stored camera results, and your
        risk indicator then uses only your other inputs.
      </Text>
      {set.isError ? (
        <Text variant="small" className="text-support-ink">
          {getErrorMessage(set.error, "We couldn't change that setting. Please try again.")}
        </Text>
      ) : null}
    </Card>
  );
}
