import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/controls';
import { Reveal } from '@/components/ui/motion';
import { Squiggle } from '@/components/ui/Scribble';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';

/**
 * Shared frame for sign-in / sign-up: the brand badge, a big title with the
 * website's hand-drawn underline, over a faint ripple backdrop.
 */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <Screen ambient="water">
      <View className="gap-8 pt-6">
        <Reveal index={0}>
          <View className="gap-3">
            <Badge label="brainhealth" tone="lavender" />
            <View style={{ alignSelf: 'flex-start' }}>
              <Text variant="display">{title}</Text>
              <Squiggle />
            </View>
            <Text variant="body" className="text-ink-soft">
              {subtitle}
            </Text>
          </View>
        </Reveal>
        <Reveal index={1}>{children}</Reveal>
      </View>
    </Screen>
  );
}
