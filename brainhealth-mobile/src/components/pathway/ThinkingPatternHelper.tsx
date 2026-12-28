import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { SupportBanner } from '@/components/ui/feedback';
import { Fade } from '@/components/ui/motion';
import { Text } from '@/components/ui/Text';
import { useSpotThinkingPattern } from '@/hooks/pathway';

/** Under the thought in a Thought Record: suggests which common thinking pattern it may be, with one question to try. */
export function ThinkingPatternHelper({ thought, situation }: { thought: string; situation?: string }) {
  const spot = useSpotThinkingPattern();
  const text = thought.trim();
  // A suggestion belongs to the words it was made for.
  const current = spot.variables?.thought === text;

  return (
    <View className="gap-3">
      <Button
        title="Spot the thinking pattern"
        variant="soft"
        compact
        loading={spot.isPending}
        disabled={text.length < 8}
        onPress={() => spot.mutate({ thought: text, situation: situation?.trim() || undefined })}
      />
      {spot.isError && current ? (
        <Text variant="small" className="text-support-ink">
          We couldn&apos;t check this right now. You can carry on without it.
        </Text>
      ) : null}
      {spot.data?.crisisSupport ? <SupportBanner message={spot.data.crisisSupport} /> : null}
      {spot.data && current && !spot.data.crisisSupport ? (
        <Fade>
          <View className="gap-3 rounded-2xl bg-sunken p-4">
            {spot.data.patterns.length ? (
              spot.data.patterns.map((p) => (
                <View key={p.id} className="gap-0.5">
                  <Text variant="bodyStrong">{p.name}</Text>
                  <Text variant="small">{p.meaning}</Text>
                  <Text variant="small" className="text-primary-strong">
                    {p.question}
                  </Text>
                </View>
              ))
            ) : (
              <Text variant="small">No common pattern stood out. That is fine, carry on with the next step.</Text>
            )}
            <Text variant="small">Suggested by AI, so it can be wrong. You know your thoughts best.</Text>
          </View>
        </Fade>
      ) : null}
    </View>
  );
}
