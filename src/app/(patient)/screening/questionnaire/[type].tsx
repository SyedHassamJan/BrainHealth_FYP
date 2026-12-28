import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SuggestedExercises } from '@/components/care/SuggestedExercises';
import { AssistedEntryToggle } from '@/components/screening/AssistedEntryToggle';
import { QuestionnaireForm } from '@/components/screening/QuestionnaireForm';
import { RiskDisclaimer } from '@/components/screening/RiskDisclaimer';
import { ScoreCard } from '@/components/screening/ScoreCard';
import { Button } from '@/components/ui/Button';
import { ErrorNote, LoadingState, SupportBanner } from '@/components/ui/feedback';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useQuestionnaireDefinition, useSubmitQuestionnaire } from '@/hooks/screening';
import { getErrorMessage } from '@/lib/errors';
import type { QuestionnaireType } from '@/types';

export default function QuestionnaireScreen() {
  const { type } = useLocalSearchParams<{ type: QuestionnaireType }>();
  const router = useRouter();
  const definition = useQuestionnaireDefinition(type);
  const submit = useSubmitQuestionnaire(type);
  const saved = submit.data;
  const [assisted, setAssisted] = useState(false);

  if (saved) {
    const name = definition.data?.name ?? type;
    return (
      <Screen key="result">
        <Reveal index={0}>
          <PageHeader title="Your result" subtitle="Saved. You can find it again under Screening." />
        </Reveal>
        {saved.crisisFlag ? (
          <Reveal index={1}>
            <SupportBanner message={saved.crisisSupport} />
          </Reveal>
        ) : null}
        <Reveal index={1}>
          {saved.interpretation ? (
            <ScoreCard name={name} subtitle={definition.data?.measures} result={saved.interpretation} />
          ) : (
            <Text variant="body">
              {name}: score {saved.score}, {saved.severityLabel}
            </Text>
          )}
        </Reveal>
        <Reveal index={2}>
          <RiskDisclaimer />
        </Reveal>
        <Reveal index={3}>
          <View className="gap-3">
            {saved.interpretation?.screenPositive ? (
              <Button title="Find a therapist" onPress={() => router.push({ pathname: '/care', params: { tab: 'therapists' } })} />
            ) : null}
            <Button title="All my results" variant="soft" onPress={() => router.replace('/screening/results')} />
            <Button title="Done" variant="ghost" onPress={() => router.back()} />
          </View>
        </Reveal>
        <Reveal index={4}>
          <SuggestedExercises limit={2} />
        </Reveal>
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
        <ErrorNote message={getErrorMessage(definition.error)} onRetry={() => definition.refetch()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader back title={definition.data.name} subtitle={definition.data.measures} />
      <QuestionnaireForm
        definition={definition.data}
        submitting={submit.isPending}
        error={submit.isError ? getErrorMessage(submit.error, "We couldn't save your answers. They are still here, please try again.") : undefined}
        onSubmit={(answers) => submit.mutate({ answers, assisted })}
      />
      <AssistedEntryToggle value={assisted} onChange={setAssisted} />
    </Screen>
  );
}
