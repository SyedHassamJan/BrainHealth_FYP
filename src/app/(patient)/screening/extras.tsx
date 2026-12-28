import { useRouter } from 'expo-router';
import { Camera, CameraOff, ChevronRight, Mic } from 'lucide-react-native';
import { View } from 'react-native';

import { TextCheckIn } from '@/components/screening/TextCheckIn';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconBubble } from '@/components/ui/feedback';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useCameraEnabled } from '@/hooks/profile';
import { useAppTheme } from '@/theme/ThemeProvider';

/** Optional inputs next to the questionnaires: words, voice, a photo. They never change a questionnaire's score. */
export default function ExtraCheckInsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const cameraEnabled = useCameraEnabled();
  const inputs = [
    { icon: Mic, tone: 'peach', title: 'Voice', subtitle: 'Talk for up to a minute. The recording is not kept.', to: '/screening/voice' },
    cameraEnabled
      ? { icon: Camera, tone: 'lavender', title: 'Photo', subtitle: 'One photo of your face. The photo is not kept.', to: '/screening/camera' } as const
      : { icon: CameraOff, tone: 'lavender', title: 'Photo is off', subtitle: 'You can turn it on in Privacy and sharing.', to: '/privacy' } as const,
  ] as const;

  return (
    <Screen>
      <PageHeader back title="Extra check-ins" subtitle="All optional. They add to the combined indicator and never change your questionnaire scores." />
      <Reveal index={0}>
        <TextCheckIn />
      </Reveal>
      {inputs.map((x, i) => (
        <Reveal key={x.to} index={i + 1}>
          <Card onPress={() => router.push(x.to)} accessibilityLabel={`${x.title}. ${x.subtitle}`} className="flex-row items-center gap-4">
            <IconBubble icon={x.icon} tone={x.tone} />
            <View className="flex-1 gap-0.5">
              <Text variant="bodyStrong">{x.title}</Text>
              <Text variant="small">{x.subtitle}</Text>
            </View>
            <ChevronRight size={18} color={colors.inkSoft} />
          </Card>
        </Reveal>
      ))}
      <Reveal index={3}>
        <Button title="See combined indicator" onPress={() => router.push('/screening/combined')} />
      </Reveal>
    </Screen>
  );
}
