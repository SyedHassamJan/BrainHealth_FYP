import { useState } from 'react';
import { View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge, Chip } from '@/components/ui/controls';
import { ErrorNote, LoadingState } from '@/components/ui/feedback';
import { Text } from '@/components/ui/Text';
import { useQuestionnaireTrend } from '@/hooks/screening';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { describeChange, QUESTIONNAIRES } from '@/lib/questionnaire';
import type { QuestionnaireType } from '@/types';

/**
 * The same questionnaire over time (report §3.1: "repeat an appropriate
 * measure and view dated changes"). Only results scored the same way are
 * compared; results from an older version are counted, not mixed in.
 */
export function QuestionnaireTrend() {
  const [type, setType] = useState<QuestionnaireType>('OCIR');
  const trend = useQuestionnaireTrend(type);

  return (
    <Card className="gap-4">
      <Text variant="label">ONE QUESTIONNAIRE OVER TIME</Text>
      <View className="flex-row flex-wrap gap-2">
        {QUESTIONNAIRES.map((t) => (
          <Chip key={t.type} label={t.name} selected={t.type === type} onPress={() => setType(t.type)} />
        ))}
      </View>

      {trend.isPending ? <LoadingState /> : null}
      {trend.isError ? <ErrorNote message={getErrorMessage(trend.error)} onRetry={() => trend.refetch()} /> : null}
      {trend.data ? (
        trend.data.points.length === 0 ? (
          <Text variant="small">You haven&apos;t taken the {trend.data.name} yet. Once you take it more than once, you can compare the results here.</Text>
        ) : (
          <View className="gap-3">
            <Text variant="small">{trend.data.measures}</Text>
            {[...trend.data.points].reverse().map((p, i) => (
              <View key={p.id} className={i ? 'gap-0.5 border-t border-line pt-3' : 'gap-0.5'}>
                <View className="flex-row flex-wrap items-center justify-between gap-2">
                  <Text variant="bodyStrong">{formatDate(p.takenAt)}</Text>
                  <View className="flex-row gap-2">
                    {p.entryMode === 'PATIENT_ASSISTED_ENTRY' ? <Badge label="With help" tone="neutral" /> : null}
                    <Badge label={p.result} tone="lavender" />
                  </View>
                </View>
                {p.maxScore ? (
                  <View className="my-1 h-2 overflow-hidden rounded-full bg-sunken">
                    <View className="h-full rounded-full bg-primary" style={{ width: `${(p.score / p.maxScore) * 100}%` }} />
                  </View>
                ) : null}
                <Text variant="small">
                  Score {p.score}
                  {p.maxScore ? ` of ${p.maxScore}` : ''}
                  {describeChange(p.changeFromPrevious) ? ` · ${describeChange(p.changeFromPrevious)}` : ''}
                </Text>
              </View>
            ))}
            {trend.data.otherVersionCount ? (
              <Text variant="small">
                {trend.data.otherVersionCount} earlier result{trend.data.otherVersionCount === 1 ? ' was' : 's were'} scored a different way and
                {trend.data.otherVersionCount === 1 ? ' is' : ' are'} not compared.
              </Text>
            ) : null}
            <Text variant="small">{trend.data.note}</Text>
          </View>
        )
      ) : null}
    </Card>
  );
}
