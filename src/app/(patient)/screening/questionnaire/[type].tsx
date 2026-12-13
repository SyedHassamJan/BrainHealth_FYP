import { useLocalSearchParams, useRouter } from 'expo-router';
import { CircleCheck } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AssistedEntryToggle } from '@/components/screening/AssistedEntryToggle';

import { QuestionnaireForm } from '@/components/screening/QuestionnaireForm';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconBubble, LoadingState, SupportBanner } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/motion';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useQuestionnaireDefinition, useSubmitQuestionnaire } from '@/hooks/screening';
import { SuggestedExercises } from '@/components/care/SuggestedExercises';
import { getErrorMessage } from '@/lib/errors';
import { isScreenOnly, scoreText } from '@/lib/questionnaire';
import type { QuestionnaireType } from '@/types';

export default function QuestionnaireScreen() {
  const { type } = useLocalSearchParams<{ type: QuestionnaireType }>();
  const router = useRouter();
  const definition = useQuestionnaireDefinition(type);
  const submit = useSubmitQuestionnaire(type);
  const saved = submit.data;
  const [assisted, setAssisted] = useState(false);

  if (saved) {
    return (
      <Screen>
        <View className="gap-6 pt-6">
          <Reveal index={0}>
            <View className="items-center gap-3">
              <IconBubble icon={CircleCheck} tone="sage" size={64} />
              <Text variant="title" className="text-center">
                Submitted
              </Text>
              <Text variant="small" className="text-center">
                {isScreenOnly(type)
                  ? `${definition.data?.name ?? type} · ${scoreText(type, saved.score)}`
                  : `${definition.data?.name ?? type} · Severity: ${saved.severityLabel} · Score: ${saved.score}`}
              </Text>
            </View>
          </Reveal>
          {saved.crisisFlag ? (
            <Reveal index={1}>
              <SupportBanner message={saved.crisisSupport} />
            </Reveal>
          ) : null}
          {isScreenOnly(type) ? (
            <Reveal index={2}>
              <Card tone="lavender" className="gap-1">
                <Text variant="label">A SCREENING RESULT, NOT A DIAGNOSIS</Text>
                <Text variant="small">
                  {saved.severityLabel === 'Further professional assessment suggested'
                    ? 'Your answers suggest that talking to a qualified mental health professional may be helpful. Only a personal evaluation by a doctor can tell what these experiences mean.'
                    : 'Your answers did not meet the screening criteria. If you are still worried about what you have been experiencing, a professional can help.'}
                </Text>
              </Card>
            </Reveal>
          ) : null}
          <Reveal index={3}>
            <SuggestedExercises limit={2} />
          </Reveal>
          <Reveal index={4}>
            <View className="gap-3">
              {/* MDQ, HCL-32 and PQ-16 are not part of the fused risk indicator: screening aids only. */}
              {!isScreenOnly(type) ? <Button title="Get my risk indicator" onPress={() => router.replace('/screening/results')} /> : null}
              <Button title="Done" variant="ghost" onPress={() => router.back()} />
            </View>
          </Reveal>
        </View>
      </Screen>
    );
  }

  if (!type || definition.isPending) {
    return (
      <Screen>
        <PageHeader back title="Questionnaire" />
        <LoadingState />
      </Screen>
    );
  }

  if (definition.isError || !definition.data) {
    return (
      <Screen>
        <PageHeader back title="Questionnaire" />
        <Text variant="small" className="text-support-ink">
          {getErrorMessage(definition.error)}
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader back title={definition.data.name} subtitle={definition.data.instructions} />
      <AssistedEntryToggle value={assisted} onChange={setAssisted} />
      <Card className="p-5">
        <QuestionnaireForm
          definition={definition.data}
          submitting={submit.isPending}
          error={submit.isError ? getErrorMessage(submit.error) : undefined}
          onSubmit={(answers) => submit.mutate({ answers, assisted })}
        />
      </Card>
    </Screen>
  );
}
