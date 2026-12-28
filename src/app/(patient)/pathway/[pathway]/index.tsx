import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChartLine, ChevronRight, ClipboardList, ListChecks, MessageCircle, MessageCircleQuestion, ShieldCheck } from 'lucide-react-native';
import { View } from 'react-native';

import { LText, LanguageToggle, useContentLanguage } from '@/components/pathway/Language';
import { PathwayDisclaimer } from '@/components/pathway/PathwayDisclaimer';
import { ScoreLine } from '@/components/screening/ScoreCard';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { ErrorNote, IconBubble, LoadingState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/motion';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useStartChat } from '@/hooks/chat';
import { useMyPathwayAssessments, usePathwayActivities, usePathwayDefinition } from '@/hooks/pathway';
import { useQuestionnaireHistory } from '@/hooks/screening';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { NEXT_STEP_LABEL } from '@/lib/pathway';
import { latestPerType, QUESTIONNAIRES } from '@/lib/questionnaire';
import { useAppTheme } from '@/theme/ThemeProvider';
import { toPathway } from '@/types';

const QUESTIONNAIRE_BLURB: Record<string, string> = {
  OCIR: '18 questions about the past month. Gives a score and severity.',
  MDQ: 'A standard questionnaire about past periods of very high or irritable mood. Optional.',
  HCL32: 'A 32-item checklist about past "high" periods. Optional, another way to look at the same thing.',
};

function Row({ icon, title, subtitle, onPress, tone = 'primary' }: { icon: typeof ClipboardList; title: string; subtitle: string; onPress: () => void; tone?: 'primary' | 'lavender' | 'peach' | 'sage' }) {
  const { colors } = useAppTheme();
  return (
    <Card onPress={onPress} accessibilityLabel={title} className="flex-row items-center gap-4">
      <IconBubble icon={icon} tone={tone} />
      <View className="flex-1 gap-0.5">
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="small">{subtitle}</Text>
      </View>
      <ChevronRight size={18} color={colors.inkSoft} />
    </Card>
  );
}

/** One pathway: guided questions, its questionnaire, its activities, and past summaries. */
export default function PathwayHubScreen() {
  const { pathway: raw } = useLocalSearchParams<{ pathway: string }>();
  const pathway = toPathway(raw);
  const router = useRouter();
  const def = usePathwayDefinition(pathway);
  const activities = usePathwayActivities(pathway ?? 'OCD');
  const past = useMyPathwayAssessments();
  const results = useQuestionnaireHistory();
  const chat = useStartChat();
  const urdu = useContentLanguage() === 'ur';

  if (!pathway) {
    return (
      <Screen>
        <PageHeader back title="Support" />
        <ErrorNote message="We couldn't find that pathway." />
      </Screen>
    );
  }
  if (def.isPending) {
    return (
      <Screen>
        <PageHeader back title="Support" />
        <LoadingState />
      </Screen>
    );
  }
  if (def.isError || !def.data) {
    return (
      <Screen>
        <PageHeader back title="Support" />
        <ErrorNote message={getErrorMessage(def.error)} onRetry={() => def.refetch()} />
      </Screen>
    );
  }

  const latest = latestPerType(results.data);
  const scores = QUESTIONNAIRES.filter((q) => q.concern === pathway && latest[q.type]?.interpretation);
  const mine = (past.data ?? []).filter((a) => a.pathway === pathway);
  let i = 0;

  return (
    <Screen refreshing={activities.isRefetching} onRefresh={() => { activities.refetch(); past.refetch(); results.refetch(); }}>
      <PageHeader back title={def.data.name} subtitle={urdu ? undefined : def.data.intro} />
      {urdu ? <LText variant="body" ur={def.data.ur?.intro}>{def.data.intro}</LText> : null}
      <LanguageToggle />
      <PathwayDisclaimer draft={def.data.reviewStatus === 'DRAFT'} />

      <Reveal index={i++}>
        <Text variant="heading">Start here</Text>
      </Reveal>
      <Reveal index={i++}>
        <View className="gap-3">
          <Row
            icon={MessageCircleQuestion}
            title="Answer a few guided questions"
            subtitle={`${def.data.questions.length} short questions, one at a time. Skip any you like.`}
            onPress={() => router.push({ pathname: '/pathway/[pathway]/questions', params: { pathway } })}
          />
          <Row
            icon={MessageCircle}
            tone="sage"
            title="Or talk it through in a chat"
            subtitle={
              chat.isPending
                ? 'Opening a chat…'
                : 'The assistant asks the same gentle questions, one at a time, in your own words. It does not diagnose.'
            }
            onPress={() => {
              if (!chat.isPending) chat.mutate(pathway, { onSuccess: (s) => router.push(`/chat/${s.id}`) });
            }}
          />
          {chat.isError ? <ErrorNote message={getErrorMessage(chat.error)} /> : null}
          {def.data.questionnaire ? (
            <Row
              icon={ClipboardList}
              tone="lavender"
              title={`Questionnaire: ${def.data.questionnaireName}`}
              subtitle={QUESTIONNAIRE_BLURB[def.data.questionnaire] ?? 'A standard questionnaire. Optional.'}
              onPress={() => router.push({ pathname: '/screening/questionnaire/[type]', params: { type: def.data.questionnaire! } })}
            />
          ) : null}
          {def.data.extraQuestionnaires?.map((x) => (
            <Row
              key={x.type}
              icon={ClipboardList}
              tone="lavender"
              title={`Also available: ${x.name}`}
              subtitle={QUESTIONNAIRE_BLURB[x.type] ?? 'A standard questionnaire. Optional.'}
              onPress={() => router.push({ pathname: '/screening/questionnaire/[type]', params: { type: x.type } })}
            />
          ))}
          {!def.data.questionnaire && def.data.questionnaireNote ? (
            <Card className="gap-1">
              <Text variant="label">ABOUT QUESTIONNAIRES</Text>
              <Text variant="small">{def.data.questionnaireNote}</Text>
            </Card>
          ) : null}
        </View>
      </Reveal>

      {scores.length ? (
        <Reveal index={i++}>
          <Card onPress={() => router.push('/screening/results')} accessibilityLabel="Your latest scores" className="gap-4">
            <Text variant="heading">Your latest scores</Text>
            {scores.map((q) => (
              <ScoreLine key={q.type} name={q.name} when={formatDate(latest[q.type]!.createdAt)} result={latest[q.type]!.interpretation!} />
            ))}
            <Text variant="label" className="text-primary-strong">
              See what they mean
            </Text>
          </Card>
        </Reveal>
      ) : null}

      <Reveal index={i++}>
        <View className="gap-1">
          <Text variant="heading">Activities</Text>
          <Text variant="small">Self-help exercises you can fill in as often as you like.</Text>
        </View>
      </Reveal>
      <Reveal index={i++}>
        <View className="gap-3">
          {pathway === 'BIPOLAR' ? (
            <Row icon={ChartLine} tone="sage" title="Mood, Energy and Sleep Chart" subtitle="Built from your daily check-ins on Home." onPress={() => router.push('/pathway/sleep-chart')} />
          ) : null}
          {pathway === 'OCD' ? (
            <Row icon={ShieldCheck} tone="sage" title="My ERP plan" subtitle="Exposure steps written by your therapist, and your practice." onPress={() => router.push('/erp')} />
          ) : null}
          {activities.isPending ? <LoadingState /> : null}
          {activities.isError ? <ErrorNote message={getErrorMessage(activities.error)} onRetry={() => activities.refetch()} /> : null}
          {activities.data?.map((a) => (
            <Row key={a.id} icon={ListChecks} tone="peach" title={(urdu && a.translations?.ur?.title) || a.title} subtitle={(urdu && a.translations?.ur?.description) || a.description} onPress={() => router.push(`/exercise/${a.id}`)} />
          ))}
        </View>
      </Reveal>

      {mine.length ? (
        <Reveal index={i++}>
          <View className="gap-3">
            <Text variant="heading">Your summaries</Text>
            {mine.map((a) => (
              <Card key={a.id} onPress={() => router.push({ pathname: '/pathway/summary/[id]', params: { id: a.id } })} className="flex-row items-center justify-between gap-3">
                <Text variant="bodyStrong">{formatDate(a.createdAt)}</Text>
                <View className="flex-row flex-wrap justify-end gap-2">
                  {a.reviewStatus === 'REVIEWED' ? <Badge label="Reviewed" tone="sage" /> : null}
                  <Badge label={NEXT_STEP_LABEL[a.nextStep]} tone={a.nextStep === 'urgent_support' ? 'peach' : 'neutral'} />
                </View>
              </Card>
            ))}
          </View>
        </Reveal>
      ) : null}
    </Screen>
  );
}
