import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';

import { RecommendationCard } from '@/components/screening/RecommendationCard';
import { RiskBar } from '@/components/screening/RiskBar';
import { WeightShare } from '@/components/screening/WeightShare';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingState, SupportBanner } from '@/components/ui/feedback';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAssess } from '@/hooks/screening';
import { getErrorMessage } from '@/lib/errors';

const AREAS = [
  { key: 'ocd', label: 'OCD' },
  { key: 'bipolar', label: 'Bipolar' },
] as const;

/** Questionnaire, words and (optionally) a photo in one level. Experimental, and always second to the questionnaire score. */
export default function CombinedIndicatorScreen() {
  const router = useRouter();
  const assess = useAssess();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    assess.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const result = assess.data;
  const conditions = result?.breakdown.conditions;

  return (
    <Screen>
      <PageHeader back title="Combined indicator" subtitle="Your questionnaire together with any extra check-ins." />
      {assess.isPending || assess.isIdle ? <LoadingState label="Bringing your recent answers together…" /> : null}

      {assess.isError ? (
        <>
          <Card tone="peach">
            <Text variant="body" className="text-support-ink">
              {getErrorMessage(assess.error)}
            </Text>
          </Card>
          <Button title="Take a questionnaire" onPress={() => router.push('/screening/questionnaire')} />
          <Button title="Try again" variant="ghost" onPress={() => assess.mutate()} />
        </>
      ) : null}

      {result && conditions ? (
        <>
          {result.crisisFlag ? <SupportBanner /> : null}
          {AREAS.map((a, i) => {
            const c = conditions[a.key];
            return (
              <Reveal key={a.key} index={i}>
                <Card className="gap-5">
                  <RiskBar label={a.label} score={c?.risk ?? null} confidence={c?.confidence} />
                  {c ? <WeightShare sources={c.sources} /> : null}
                </Card>
              </Reveal>
            );
          })}
          <Reveal index={2}>
            <Card tone="lavender" className="gap-1">
              <Text variant="label">EXPERIMENTAL, NOT A DIAGNOSIS</Text>
              <Text variant="small">
                We chose how much each part counts; it has not been tested in a clinical study. If this differs from your questionnaire score, go by
                the questionnaire.
              </Text>
            </Card>
          </Reveal>
          {result.breakdown.recommendations
            .filter((r) => r.action)
            .map((r) => (
              <RecommendationCard key={r.id} recommendation={r} />
            ))}
          <View className="gap-3">
            <Button title="My questionnaire scores" variant="soft" onPress={() => router.push('/screening/results')} />
            <Button title="Add an extra check-in" variant="ghost" onPress={() => router.push('/screening/extras')} />
          </View>
        </>
      ) : null}
    </Screen>
  );
}
