import { Pressable } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/motion';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/hooks/auth';
import { suggestionFor } from '@/lib/intro';
import { useIntroStore } from '@/store/introStore';

/** One small idea a day from the interests chosen in the introduction. Nothing to complete or track. */
export function EnjoyPrompt() {
  const { user } = useAuth();
  const interests = useIntroStore((s) => (user ? s.interestsByUser[user.id] : undefined));
  const suggestion = suggestionFor(interests);
  if (!user || !suggestion) return null;
  return (
    <Reveal index={4}>
      <Card tone="peach" className="gap-1.5">
        <Text variant="label">SOMETHING YOU ENJOY</Text>
        <Text variant="body">{suggestion}</Text>
        <Text variant="small">Only if it feels right today.</Text>
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => useIntroStore.getState().forget(user.id)} className="self-start pt-1">
          <Text variant="small" className="text-support-ink">
            Stop showing this
          </Text>
        </Pressable>
      </Card>
    </Reveal>
  );
}
