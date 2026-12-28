import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { SuggestedExercises } from '@/components/care/SuggestedExercises';
import { RiskDisclaimer } from '@/components/screening/RiskDisclaimer';
import { ScoreCard } from '@/components/screening/ScoreCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorNote, LoadingState } from '@/components/ui/feedback';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useQuestionnaireHistory } from '@/hooks/screening';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { latestPerType, QUESTIONNAIRES } from '@/lib/questionnaire';

/** The latest score of each questionnaire, with its rating. Questionnaires only: nothing else feeds a result. */
export default function ResultsScreen() {
  const router = useRouter();
  const history = useQuestionnaireHistory();
  const latest = latestPerType(history.data);
  const positive = Object.values(latest).some((r) => r?.interpretation?.screenPositive);

  return (
    <Screen refreshing={history.isRefetching} onRefresh={() => history.refetch()}>
      <PageHeader back title="Your results" subtitle="Your latest score on each questionnaire." />
      {history.isPending ? <LoadingState /> : null}
      {history.isError ? <ErrorNote message={getErrorMessage(history.error)} onRetry={() => history.refetch()} /> : null}

      {history.data ? (
        <>
          {QUESTIONNAIRES.map((q, i) => {
            const r = latest[q.type];
            return (
              <Reveal key={q.type} index={i}>
                {r?.interpretation ? (
                  <ScoreCard name={`${q.name} (${q.concern === 'OCD' ? 'OCD' : 'bipolar'})`} subtitle={`Taken ${formatDate(r.createdAt)}`} result={r.interpretation} />
                ) : (
                  <Card className="gap-3">
                    <View className="gap-1">
                      <Text variant="heading">{q.name}</Text>
                      <Text variant="small">
                        Not taken yet. {q.measures}, {q.length}.
                      </Text>
                    </View>
                    <Button
                      title={`Take the ${q.name}`}
                      variant="soft"
                      compact
                      onPress={() => router.push({ pathname: '/screening/questionnaire/[type]', params: { type: q.type } })}
                    />
                  </Card>
                )}
              </Reveal>
            );
          })}
          <Reveal index={3}>
            <RiskDisclaimer />
          </Reveal>
          {positive ? <Button title="Find a therapist" onPress={() => router.push({ pathname: '/care', params: { tab: 'therapists' } })} /> : null}
          <SuggestedExercises limit={3} />
          <Button title="See changes over time" variant="ghost" onPress={() => router.push('/screening/progress')} />
        </>
      ) : null}
    </Screen>
  );
}
