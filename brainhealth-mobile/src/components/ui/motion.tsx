import { useEffect, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { Text } from './Text';

/**
 * Entrance, as on the website: content rises into place and eases out.
 * `index` staggers siblings by a fraction of a second so a screen settles in
 * rather than appearing all at once. Skipped entirely when the phone's
 * "reduce motion" setting is on.
 *
 * These wrappers take a plain `style` (no className) on purpose: put
 * className-styled Views INSIDE them.
 */
export function Reveal({
  children,
  index = 0,
  style,
}: {
  children: ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <Animated.View style={style}>{children}</Animated.View>;
  return (
    <Animated.View
      entering={FadeInDown.duration(560)
        .delay(Math.min(index, 7) * 70)
        .easing(Easing.out(Easing.cubic))
        .withInitialValues({ transform: [{ translateY: 28 }] })}
      style={style}>
      {children}
    </Animated.View>
  );
}

/** Plain fade, for content that should not move at all (lists, chat bubbles). */
export function Fade({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  return (
    <Animated.View entering={reduce ? undefined : FadeIn.duration(320)} style={style}>
      {children}
    </Animated.View>
  );
}

/** Word `index` fades in as `clock` (counted in words) passes it. */
function Word({ children, index, clock, variant }: { children: string; index: number; clock: SharedValue<number>; variant: 'display' | 'title' }) {
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (clock.value - index) / WORD_FADE)) }));
  return (
    <Animated.View style={[{ maxWidth: '100%' }, style]}>
      <Text variant={variant}>{children}</Text>
    </Animated.View>
  );
}

const WORD_MS = 110;
/** How many words are part-way through fading at once. */
const WORD_FADE = 5;

/**
 * A heading that arrives word by word, at about the pace of calm speech. Screen
 * readers get the whole sentence at once, and with "reduce motion" on so does
 * everyone else.
 */
export function WordsIn({ children, variant = 'display' }: { children: string; variant?: 'display' | 'title' }) {
  const reduce = useReducedMotion();
  const words = children.split(/\s+/);
  const end = words.length + WORD_FADE;
  const clock = useSharedValue(0);
  useEffect(() => {
    if (!reduce) clock.value = withTiming(end, { duration: end * WORD_MS, easing: Easing.linear });
  }, [reduce, clock, end]);
  if (reduce) {
    return (
      <Text variant={variant} accessibilityRole="header">
        {children}
      </Text>
    );
  }
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={children} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: variant === 'display' ? 9 : 7 }}>
      {words.map((word, i) => (
        <Word key={i} index={i} clock={clock} variant={variant}>
          {word}
        </Word>
      ))}
    </View>
  );
}
