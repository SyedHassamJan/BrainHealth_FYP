import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorNote, LoadingState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useRecentCheckIns } from '@/hooks/pathway';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Moon } from 'lucide-react-native';

const BAR_HEIGHT = 120;

/** One small bar chart: one column per check-in. Values are what the person entered, nothing inferred. */
function Bars({ title, values, max, unit, color }: { title: string; values: { key: string; label: string; value: number | null }[]; max: number; unit: string; color: string }) {
  const shown = values.filter((v) => v.value !== null);
  return (
    <Card className="gap-3">
      <View className="flex-row items-baseline justify-between">
        <Text variant="heading">{title}</Text>
        <Text variant="small">{shown.length ? `${shown.length} entries` : 'No entries yet'}</Text>
      </View>
      <View className="flex-row items-end gap-1" style={{ height: BAR_HEIGHT }} accessibilityLabel={`${title}: ${shown.map((v) => `${v.label} ${v.value}${unit}`).join(', ')}`}>
        {values.map((v) => (
          <View key={v.key} className="flex-1 items-center justify-end" style={{ height: BAR_HEIGHT }}>
            {v.value !== null ? (
              <View style={{ height: Math.max(4, (v.value / max) * BAR_HEIGHT), width: '70%', borderRadius: 6, backgroundColor: color, opacity: 0.75 }} />
            ) : (
              <View style={{ height: 4, width: '70%', borderRadius: 2 }} className="bg-sunken" />
            )}
          </View>
        ))}
      </View>
      <View className="flex-row justify-between">
        <Text variant="small">{values[0]?.label}</Text>
        <Text variant="small">{values[values.length - 1]?.label}</Text>
      </View>
    </Card>
  );
}

export default function SleepChartScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const q = useRecentCheckIns(14);

  if (q.isPending) {
    return (
      <Screen>
        <PageHeader back title="Mood, energy and sleep" />
        <LoadingState />
      </Screen>
    );
  }
  if (q.isError) {
    return (
      <Screen>
        <PageHeader back title="Mood, energy and sleep" />
        <ErrorNote message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />
      </Screen>
    );
  }
  const logs = q.data ?? [];
  const label = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short' });

  return (
    <Screen refreshing={q.isRefetching} onRefresh={() => q.refetch()}>
      <PageHeader back title="Mood, energy and sleep" subtitle="Your check-ins from the last two weeks. Tracking can help you and your clinician notice changes; it is not a diagnosis." />
      {logs.length === 0 ? (
        <EmptyState icon={Moon} title="No check-ins yet" message="Check in on Home and add your energy and sleep. They will appear here." />
      ) : (
        <>
          <Bars title="Mood intensity" max={10} unit="/10" color={colors.sage} values={logs.map((l) => ({ key: l.id, label: label(l.loggedAt), value: l.intensity }))} />
          <Bars title="Energy" max={10} unit="/10" color={colors.primary} values={logs.map((l) => ({ key: l.id, label: label(l.loggedAt), value: l.energy ?? null }))} />
          <Bars title="Sleep" max={12} unit=" h" color={colors.lavender} values={logs.map((l) => ({ key: l.id, label: label(l.loggedAt), value: l.sleepHours ?? null }))} />
          <Card tone="primary" className="gap-1">
            <Text variant="small">
              Several nights of much less sleep while feeling full of energy is worth mentioning to a professional soon, even if you feel fine.
            </Text>
          </Card>
        </>
      )}
      <Button title="Check in now" variant="soft" onPress={() => router.push('/home')} />
    </Screen>
  );
}
