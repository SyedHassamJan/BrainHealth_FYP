import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { cn } from '@/lib/cn';
import { riskLevel } from '@/theme/tokens';
import type { RiskSource } from '@/types';

const fillTone: Record<ReturnType<typeof riskLevel>['tone'], string> = {
  sage: 'bg-sage',
  primary: 'bg-primary',
  peach: 'bg-peach',
  rose: 'bg-rose',
};

const SOURCE_LABEL: Record<RiskSource, string> = {
  questionnaire: 'your questionnaire',
  text: 'your typed or spoken text',
  facial: 'your camera check-in',
};

/** "Based on your questionnaire and typed or spoken text" from the sources the backend actually used for this condition. */
function basedOnNote(sources?: { source: RiskSource }[]): string | undefined {
  if (!sources || sources.length === 0) return undefined;
  const labels = [...new Set(sources.map((s) => SOURCE_LABEL[s.source]))];
  if (labels.length === 1) return `Based on ${labels[0]}.`;
  return `Based on ${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}.`;
}

const LEVELS = ['Low', 'Mild', 'Moderate', 'High'] as const;

/**
 * One condition's risk indicator as a LEVEL (Low / Mild / Moderate / High) on a
 * four-step meter. The underlying 0-100 number is deliberately not shown: it
 * comes from fixed rules, not a probability, and a number like "62/100" reads
 * as "62% chance of having a disorder" (report §12.3). `null` means "not
 * enough recent input", never a fake zero. `sources` becomes a short note
 * naming what the level was based on.
 */
export function RiskBar({
  label,
  score,
  confidence,
  sources,
}: {
  label: string;
  score: number | null;
  confidence?: 'low' | 'high';
  sources?: { source: RiskSource }[];
}) {
  if (score === null) {
    return (
      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text variant="bodyStrong">{label}</Text>
          <Text variant="small">Not enough recent input</Text>
        </View>
        <View className="h-3 rounded-full bg-sunken" />
      </View>
    );
  }

  const level = riskLevel(score);
  const reached = LEVELS.indexOf(level.label as (typeof LEVELS)[number]);
  const note = basedOnNote(sources);
  return (
    <View className="gap-2" accessible accessibilityLabel={`${label}: ${level.label}${confidence === 'low' ? ', indicative only' : ''}`}>
      <View className="flex-row items-center justify-between">
        <Text variant="bodyStrong">{label}</Text>
        <Text variant="small">
          {level.label}
          {confidence === 'low' ? ' (indicative only)' : ''}
        </Text>
      </View>
      <View className="flex-row gap-1.5">
        {LEVELS.map((l, i) => (
          <View key={l} className={cn('h-3 flex-1 rounded-full', i <= reached ? fillTone[level.tone] : 'bg-sunken')} />
        ))}
      </View>
      {note ? <Text variant="small">{note}</Text> : null}
    </View>
  );
}
