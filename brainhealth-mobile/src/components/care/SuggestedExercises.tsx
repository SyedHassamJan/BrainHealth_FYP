import { useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { ErrorNote, IconBubble } from '@/components/ui/feedback';
import { Text } from '@/components/ui/Text';
import { useExerciseSuggestions } from '@/hooks/care';
import { getErrorMessage } from '@/lib/errors';
import type { ExerciseSuggestion } from '@/types';

/**
 * "Suggested for you": exercises picked by fixed, published rules from the
 * person's own questionnaires, guided questions and sleep check-ins. Each card
 * says why it was suggested and whether a clinician has checked it yet, so it
 * never reads as a prescription. Shows nothing until there is a suggestion.
 */
export function SuggestedExercises({ limit }: { limit?: number }) {
  const q = useExerciseSuggestions();
  if (q.isError) return <ErrorNote message={getErrorMessage(q.error, "We couldn't load your suggested exercises.")} onRetry={() => q.refetch()} />;
  const items = (q.data ?? []).slice(0, limit);
  if (items.length === 0) return null;

  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-3">
        <IconBubble icon={Sparkles} tone="lavender" size={36} />
        <View className="flex-1">
          <Text variant="heading">Suggested for you</Text>
          <Text variant="small">Based on your recent answers. Try one if it feels right; you can skip any of them.</Text>
        </View>
      </View>
      {items.map((s) => (
        <SuggestionCard key={s.id} suggestion={s} />
      ))}
    </View>
  );
}

function SuggestionCard({ suggestion: s }: { suggestion: ExerciseSuggestion }) {
  const router = useRouter();
  const [first, ...more] = s.reasons;
  const checked = s.reviewStatus === 'APPROPRIATE';
  return (
    <Card
      tone="lavender"
      onPress={() => router.push(`/exercise/${s.exercise.id}`)}
      accessibilityLabel={`${s.exercise.title}. Suggested because: ${s.reasons.join(' ')}`}
      className="gap-2.5"
    >
      <Text variant="bodyStrong">{s.exercise.title}</Text>
      {first ? (
        <Text variant="small">
          Why: {first}
          {more.length ? ` (and ${more.length} more reason${more.length > 1 ? 's' : ''})` : ''}
        </Text>
      ) : null}
      {checked && s.reviewNote ? <Text variant="small">Your therapist says: {s.reviewNote}</Text> : null}
      <View className="flex-row flex-wrap gap-2">
        <Badge label={checked ? 'Checked by your therapist' : 'Suggested by the app'} tone={checked ? 'sage' : 'neutral'} />
        {s.exercise.duration ? <Badge label={`${s.exercise.duration} min`} tone="neutral" /> : null}
      </View>
    </Card>
  );
}
