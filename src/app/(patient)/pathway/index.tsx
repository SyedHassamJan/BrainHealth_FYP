import { useRouter } from 'expo-router';
import { Ear, HelpCircle, Repeat, Waves } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { PathwayDisclaimer } from '@/components/pathway/PathwayDisclaimer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconBubble } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/motion';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';

const CHOICES = [
  {
    pathway: 'OCD' as const,
    icon: Repeat,
    tone: 'primary' as const,
    title: 'Unwanted thoughts and repeated actions',
    subtitle: 'OCD-related concerns: intrusive thoughts, checking, washing, counting, seeking reassurance.',
  },
  {
    pathway: 'BIPOLAR' as const,
    icon: Waves,
    tone: 'lavender' as const,
    title: 'Big changes in mood, energy and sleep',
    subtitle: 'Bipolar-related concerns: periods of very high energy or little sleep, and periods of low mood.',
  },
  {
    pathway: 'PSYCHOSIS' as const,
    icon: Ear,
    tone: 'peach' as const,
    title: 'Unusual experiences',
    subtitle: "Hearing or seeing things others don't, strong beliefs others disagree with, or thoughts that feel hard to organize. Many things can cause these.",
  },
];

export default function ChooseConcernScreen() {
  const router = useRouter();
  const [unsure, setUnsure] = useState(false);

  return (
    <Screen>
      <PageHeader back title="What would you like support with?" subtitle="Choose what sounds closest. You can come back and choose again at any time." />
      <PathwayDisclaimer />
      <View className="gap-3">
        {CHOICES.map((c, i) => (
          <Reveal key={c.pathway} index={i}>
            <Card onPress={() => router.push({ pathname: '/pathway/[pathway]', params: { pathway: c.pathway } })} accessibilityLabel={c.title} className="flex-row items-start gap-4">
              <IconBubble icon={c.icon} tone={c.tone} />
              <View className="flex-1 gap-1">
                <Text variant="bodyStrong">{c.title}</Text>
                <Text variant="small">{c.subtitle}</Text>
              </View>
            </Card>
          </Reveal>
        ))}
        <Reveal index={CHOICES.length}>
          <Card onPress={() => setUnsure((u) => !u)} accessibilityLabel="I am not sure" className="flex-row items-start gap-4">
            <IconBubble icon={HelpCircle} tone="peach" />
            <View className="flex-1 gap-1">
              <Text variant="bodyStrong">I&apos;m not sure</Text>
              <Text variant="small">That&apos;s completely fine.</Text>
            </View>
          </Card>
        </Reveal>
        {unsure ? (
          <Card tone="primary" className="gap-3">
            <Text variant="body">
              You don&apos;t need a label to get support. You could try a general questionnaire, write in your journal, or talk to a therapist who can help you make sense of things.
            </Text>
            <Button title="Talk to a therapist" variant="soft" compact onPress={() => router.push({ pathname: '/care', params: { tab: 'therapists' } })} />
            <Button title="Try a general questionnaire" variant="ghost" compact onPress={() => router.push('/screening/questionnaire')} />
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}
