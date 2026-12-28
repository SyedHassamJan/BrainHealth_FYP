import { QuestionnaireTrend } from '@/components/screening/QuestionnaireTrend';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';

export default function ProgressScreen() {
  return (
    <Screen>
      <PageHeader back title="Your progress" subtitle="How your score on each questionnaire has changed." />
      <Reveal index={0}>
        <QuestionnaireTrend />
      </Reveal>
    </Screen>
  );
}
