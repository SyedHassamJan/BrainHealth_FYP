import { useRouter } from 'expo-router';
import { ChartLine, ChevronRight, ClipboardList, Repeat, Sparkles, Waves } from 'lucide-react-native';
import { View } from 'react-native';

import { RiskDisclaimer } from '@/components/screening/RiskDisclaimer';
import { ScoreLine } from '@/components/screening/ScoreCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorNote, IconBubble } from '@/components/ui/feedback';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useQuestionnaireHistory } from '@/hooks/screening';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { latestPerType, QUESTIONNAIRES } from '@/lib/questionnaire';
import { useAppTheme } from '@/theme/ThemeProvider';
import { TourTarget } from '@/tour/TourTarget';

const CONCERNS = [
  { pathway: 'OCD', icon: Repeat, tone: 'primary', title: 'OCD', subtitle: 'Unwanted thoughts, checking, washing, counting, seeking reassurance.' },
  { pathway: 'BIPOLAR', icon: Waves, tone: 'lavender', title: 'Bipolar', subtitle: 'Big changes in mood, energy and sleep.' },
] as const;

/** The questionnaires give the result (clinician feedback, 2026-12-17); words, voice and a photo are optional extras. */
export default function ScreeningHubScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const history = useQuestionnaireHistory();
  const latest = latestPerType(history.data);
  const taken = QUESTIONNAIRES.filter((q) => latest[q.type]?.interpretation);

  return (
    <Screen tabBarSpace refreshing={history.isRefetching} onRefresh={() => history.refetch()}>
      <Reveal index={0}>
        <PageHeader title="Screening" subtitle="Two areas: OCD and bipolar. Pick the one that sounds closest." />
      </Reveal>

      {CONCERNS.map((c, i) => (
        <Reveal key={c.pathway} index={i + 1}>
          <Card
            tone={c.tone}
            onPress={() => router.push({ pathname: '/pathway/[pathway]', params: { pathway: c.pathway } })}
            accessibilityLabel={`${c.title}. ${c.subtitle}`}
            className="gap-4 p-6">
            <View className="flex-row items-center justify-between">
              <c.icon size={30} color={colors.ink} strokeWidth={2} />
              <ChevronRight size={22} color={colors.ink} />
            </View>
            <View className="gap-1">
              <Text variant="title">{c.title}</Text>
              <Text variant="small" className="text-ink">
                {c.subtitle}
              </Text>
            </View>
            <Text variant="label">Questions, questionnaire and activities</Text>
          </Card>
        </Reveal>
      ))}

      <Reveal index={3}>
        <TourTarget id="screening.questionnaire">
          <Card onPress={() => router.push('/screening/questionnaire')} accessibilityLabel="All questionnaires" className="flex-row items-center gap-4">
            <IconBubble icon={ClipboardList} tone="sage" />
            <View className="flex-1 gap-0.5">
              <Text variant="bodyStrong">All questionnaires</Text>
              <Text variant="small">{QUESTIONNAIRES.map((q) => q.name).join(', ')}</Text>
            </View>
            <ChevronRight size={18} color={colors.inkSoft} />
          </Card>
        </TourTarget>
      </Reveal>

      <Reveal index={4}>
        <TourTarget id="screening.results">
          <Card className="gap-4">
            <Text variant="heading">Your latest scores</Text>
            {history.isError ? <ErrorNote message={getErrorMessage(history.error)} onRetry={() => history.refetch()} /> : null}
            {taken.map((q) => (
              <ScoreLine key={q.type} name={q.name} when={formatDate(latest[q.type]!.createdAt)} result={latest[q.type]!.interpretation!} />
            ))}
            {history.data && taken.length === 0 ? <Text variant="small">Your score and severity will show here after your first questionnaire.</Text> : null}
            {taken.length ? <Button title="See what they mean" onPress={() => router.push('/screening/results')} /> : null}
          </Card>
        </TourTarget>
      </Reveal>

      {taken.length ? (
        <Reveal index={5}>
          <Button
            title="Changes over time"
            variant="ghost"
            icon={<ChartLine size={18} color={colors.ink} strokeWidth={1.8} />}
            onPress={() => router.push('/screening/progress')}
          />
        </Reveal>
      ) : null}

      <Reveal index={6}>
        <Card onPress={() => router.push('/screening/extras')} accessibilityLabel="Extra check-ins, optional" className="flex-row items-center gap-4">
          <IconBubble icon={Sparkles} tone="peach" />
          <View className="flex-1 gap-0.5">
            <Text variant="bodyStrong">Extra check-ins (optional)</Text>
            <Text variant="small">Your words, voice or a photo, and the combined indicator.</Text>
          </View>
          <ChevronRight size={18} color={colors.inkSoft} />
        </Card>
      </Reveal>

      <Reveal index={7}>
        <RiskDisclaimer />
      </Reveal>
    </Screen>
  );
}
