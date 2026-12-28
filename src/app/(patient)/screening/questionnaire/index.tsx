import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { QUESTIONNAIRES } from '@/lib/questionnaire';

export default function QuestionnaireChooserScreen() {
  const router = useRouter();

  return (
    <Screen>
      <PageHeader back title="Choose a questionnaire" subtitle="Published screening questionnaires. You see your score and what it means straight away." />
      <View className="gap-3">
        {QUESTIONNAIRES.map((i, index) => (
          <Reveal key={i.type} index={index}>
            <Card onPress={() => router.push({ pathname: '/screening/questionnaire/[type]', params: { type: i.type } })} accessibilityLabel={i.name} className="gap-2">
              <Badge label={i.concern === 'OCD' ? 'OCD' : 'Bipolar'} tone={i.concern === 'OCD' ? 'primary' : 'lavender'} />
              <Text variant="heading">{i.name}</Text>
              <Text variant="small">
                {i.measures} · {i.length}
              </Text>
            </Card>
          </Reveal>
        ))}
      </View>
    </Screen>
  );
}
