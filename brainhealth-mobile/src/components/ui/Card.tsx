import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { cn } from '@/lib/cn';
import { softShadow } from '@/theme/tokens';

type Tone = 'surface' | 'primary' | 'lavender' | 'peach' | 'support';

const tones: Record<Tone, string> = {
  surface: 'border-line bg-surface',
  primary: 'border-transparent bg-primary-soft',
  lavender: 'border-transparent bg-lavender-soft',
  peach: 'border-transparent bg-peach-soft',
  support: 'border-support-line bg-support',
};

interface Props {
  children: ReactNode;
  tone?: Tone;
  onPress?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** A flat, rounded surface in one of the brand colours. Tappable cards press down, then spring back. */
export function Card({ children, tone = 'surface', onPress, className, style, accessibilityLabel }: Props) {
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const body = (
    <View className="rounded-[24px]" style={tone === 'surface' ? softShadow : undefined}>
      <View className={cn('overflow-hidden rounded-[24px] border p-5', tones[tone], className)} style={style}>
        {children}
      </View>
    </View>
  );
  if (!onPress) return body;
  return (
    <Animated.View style={animated}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        onPressIn={() => {
          if (!reduce) scale.value = withTiming(0.97, { duration: 110 });
        }}
        onPressOut={() => {
          if (!reduce) scale.value = withSpring(1, { damping: 14, stiffness: 260 });
        }}>
        {body}
      </Pressable>
    </Animated.View>
  );
}
