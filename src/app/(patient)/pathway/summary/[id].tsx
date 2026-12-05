import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

import { LText } from '@/components/pathway/Language';
import { PathwayDisclaimer } from '@/components/pathway/PathwayDisclaimer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { ErrorNote, LoadingState, SupportBanner } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/motion';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { usePathwaySummary } from '@/hooks/pathway';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import type { SourceLabel } from '@/types';

const SOURCE: Record<SourceLabel, string> = {
  PATIENT_REPORTED: 'What you told us',
  GUARDIAN_OBSERVED: 'Guardian observations',
  AI_GENERATED_SUMMARY: 'AI summary',
  CLINICIAN_REVIEWED: 'Reviewed by a clinician',
};

function Section({ title, source, children }: { title: string; source?: SourceLabel; children: React.ReactNode }) {
  return (
    <Card className="gap-3">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text variant="heading">{title}</Text>
        {source ? <Badge label={SOURCE[source]} tone="neutral" /> : null}
      </View>
      {children}
    </Card>
  );
}

/** The screening-support summary: every part labelled with where it came from. */
export default function PathwaySummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const q = usePathwaySummary(id);

  if (q.isPending) {
    return (
      <Screen>
        <PageHeader back title="Your summary" />
        <LoadingState />
      </Screen>
    );
  }
  if (q.isError || !q.data) {
    return (
      <Screen>
        <PageHeader back title="Your summary" />
        <ErrorNote message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />
      </Screen>
    );
  }
  const s = q.data;
  const answered = s.patientReport.answers.filter((a) => !a.skipped);
  const skipped = s.patientReport.answers.length - answered.length;
  let i = 0;

  return (
    <Screen>
      <PageHeader back title="Your summary" subtitle={`${s.pathwayName} · ${formatDate(s.createdAt)}`} />

      {s.safety.flagged ? (
        <Reveal index={i++}>
          <SupportBanner message={s.nextStep.text} />
        </Reveal>
      ) : (
        <Reveal index={i++}>
          <Card tone="primary" className="gap-2">
            <Text variant="label">SUGGESTED NEXT STEP</Text>
            <LText variant="body" ur={s.nextStep.textUr}>{s.nextStep.text}</LText>
            {s.nextStep.code !== 'information' ? (
              <Button title="Find a therapist" variant="soft" compact onPress={() => router.push({ pathname: '/care', params: { tab: 'therapists' } })} />
            ) : null}
          </Card>
        </Reveal>
      )}

      <Reveal index={i++}>
        <PathwayDisclaimer draft={s.contentStatus === 'DRAFT'} />
      </Reveal>

      {s.clinicianReview ? (
        <Reveal index={i++}>
          {s.clinicianReview.status === 'REVIEWED' ? (
            <Section title="Reviewed by your therapist" source={s.clinicianReview.source}>
              <Text variant="small">
                {s.clinicianReview.reviewerName ?? 'Your therapist'}
                {s.clinicianReview.reviewedAt ? ` · ${formatDate(s.clinicianReview.reviewedAt)}` : ''}
              </Text>
              {s.clinicianReview.note ? <Text variant="body">{`“${s.clinicianReview.note}”`}</Text> : null}
            </Section>
          ) : (
            <Card className="gap-1">
              <Text variant="label">NOT REVIEWED YET</Text>
              <Text variant="small">If you share your records with a therapist, they can read this summary and mark it as reviewed.</Text>
            </Card>
          )}
        </Reveal>
      ) : null}

      <Reveal index={i++}>
        <Section title="Your answers" source={s.patientReport.source}>
          {answered.length === 0 ? <Text variant="small">You skipped all the questions. That&apos;s okay.</Text> : null}
          {answered.map((a) => (
            <View key={a.questionId} className="gap-0.5">
              <Text variant="small">{a.question}</Text>
              {a.choice ? <Text variant="bodyStrong">{a.choice}</Text> : null}
              {a.text ? <Text variant="body" className="text-ink-soft">{`“${a.text}”`}</Text> : null}
            </View>
          ))}
          {skipped ? <Text variant="small">{skipped} question{skipped === 1 ? '' : 's'} skipped.</Text> : null}
        </Section>
      </Reveal>

      <Reveal index={i++}>
        <Section title={`Questionnaire: ${s.questionnaire.instrument}`} source={s.questionnaire.source}>
          {s.questionnaire.missing ? (
            <>
              <Text variant="small">Not taken yet. It can add a standard measure to this summary.</Text>
              <Button title={`Take the ${s.questionnaire.instrument}`} variant="soft" compact onPress={() => router.push({ pathname: '/screening/questionnaire/[type]', params: { type: s.questionnaire.type } })} />
            </>
          ) : (
            <>
              <Text variant="bodyStrong">{s.questionnaire.result}</Text>
              <Text variant="small">
                {s.questionnaire.type === 'MDQ' ? `${s.questionnaire.score} of 13 experiences` : `Score ${s.questionnaire.score}`} · {formatDate(s.questionnaire.takenAt)}
              </Text>
            </>
          )}
        </Section>
      </Reveal>

      <Reveal index={i++}>
        {s.tracking.kind === 'activities' ? (
          <Section title={`Activities, last ${s.tracking.days} days`} source={s.tracking.source}>
            {s.tracking.activities.map((a) => (
              <View key={a.exerciseId} className="flex-row justify-between">
                <Text variant="body">{a.title}</Text>
                <Text variant="small">{a.entries === 1 ? 'once' : `${a.entries} times`}</Text>
              </View>
            ))}
          </Section>
        ) : (
          <Section title={`Mood, energy and sleep, last ${s.tracking.days} days`} source={s.tracking.source}>
            {s.tracking.checkIns === 0 ? (
              <Text variant="small">No check-ins yet. Add energy and sleep to your check-in on Home.</Text>
            ) : (
              <>
                <Text variant="body">{s.tracking.checkIns} check-ins</Text>
                {s.tracking.averageSleepHours !== null ? <Text variant="body">Average sleep: {s.tracking.averageSleepHours} hours</Text> : null}
                {s.tracking.averageEnergy !== null ? <Text variant="body">Average energy: {s.tracking.averageEnergy} / 10</Text> : null}
                {s.tracking.nightsUnder5Hours ? <Text variant="body">Nights under 5 hours: {s.tracking.nightsUnder5Hours}</Text> : null}
              </>
            )}
          </Section>
        )}
      </Reveal>

      {s.guardianObservations.items?.length ? (
        <Reveal index={i++}>
          <Section title={`What your guardian noticed, last ${s.guardianObservations.days ?? 30} days`} source={s.guardianObservations.source}>
            <Text variant="small">{s.guardianObservations.note}</Text>
            {s.guardianObservations.items.map((o) => (
              <View key={o.id} className="gap-0.5 border-t border-line pt-3">
                <Text variant="small">
                  {o.categoryLabel} · {formatDate(o.observedOn)} · {o.guardianName}
                  {o.relationship ? ` (${o.relationship})` : ''}
                </Text>
                <Text variant="body">{o.description}</Text>
              </View>
            ))}
          </Section>
        </Reveal>
      ) : null}

      <Reveal index={i++}>
        <Section title="Limitations">
          <Text variant="small">{s.disclaimer}</Text>
          {s.limitations.map((l) => (
            <Text key={l} variant="small">
              • {l}
            </Text>
          ))}
          <Text variant="small">• {s.guardianObservations.note}</Text>
        </Section>
      </Reveal>
    </Screen>
  );
}
