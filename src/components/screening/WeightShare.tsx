import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import type { RiskSource, RiskSourceContribution } from '@/types';

const NAME: Record<RiskSource, string> = { questionnaire: 'Questionnaire', text: 'Your words', facial: 'Photo' };
const FILL: Record<RiskSource, string> = { questionnaire: 'bg-primary', text: 'bg-peach', facial: 'bg-lavender' };

/** How much each input counted, e.g. 70 / 20 / 10 with a photo or 80 / 20 without one. */
export function WeightShare({ sources }: { sources: RiskSourceContribution[] }) {
  // The first part takes the rounding difference, so the shares always add up to 100.
  const rest = sources.slice(1).reduce((sum, s) => sum + Math.round(s.weight * 100), 0);
  const parts = sources.map((s, i) => ({ ...s, percent: i === 0 ? 100 - rest : Math.round(s.weight * 100) }));
  return (
    <View className="gap-2" accessible accessibilityLabel={`What counted: ${parts.map((p) => `${NAME[p.source]} ${p.percent} percent`).join(', ')}`}>
      <Text variant="label">WHAT COUNTED</Text>
      <View className="flex-row gap-1">
        {parts.map((p) => (
          <View key={p.source} style={{ flex: p.percent }}>
            <View className={`h-3 rounded-full ${FILL[p.source]}`} />
          </View>
        ))}
      </View>
      <View className="flex-row flex-wrap gap-x-4 gap-y-1">
        {parts.map((p) => (
          <View key={p.source} className="flex-row items-center gap-2">
            <View className={`h-2.5 w-2.5 rounded-full ${FILL[p.source]}`} />
            <Text variant="small">
              {NAME[p.source]} {p.percent}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
