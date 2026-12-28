import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, View, type PressableProps } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { cn } from '@/lib/cn';
import { useAppTheme } from '@/theme/ThemeProvider';

import { fonts } from '@/theme/tokens';

import { Text } from './Text';

type Variant = 'primary' | 'soft' | 'ghost' | 'support';

const container: Record<Variant, string> = {
  primary: '',
  soft: 'bg-primary-soft',
  ghost: 'bg-transparent border border-line',
  support: 'bg-peach-soft border border-support-line',
};
const label: Record<Variant, string> = {
  primary: 'text-canvas',
  soft: 'text-primary-strong',
  ghost: 'text-ink',
  support: 'text-support-ink',
};

interface Props extends Omit<PressableProps, 'children' | 'onPress'> {
  /** Accepts plain handlers and react-hook-form's `handleSubmit(...)`. */
  onPress?: (e?: any) => unknown;
  title: string;
  variant?: Variant;
  loading?: boolean;
  icon?: ReactNode;
  /** Full-width by default (the natural shape for a single main action). */
  compact?: boolean;
}

/**
 * The website's button: near-black, turning brand blue under the finger (its
 * hover effect), with a small press-and-spring and a light haptic. Disabled and
 * loading states dim.
 */
export function Button({ title, variant = 'primary', loading, disabled, icon, compact, onPress, ...rest }: Props) {
  const { colors } = useAppTheme();
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const press = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const rest0 = colors.ink;
  const held = colors.primary;
  const fill = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(press.value, [0, 1], [rest0, held]) }));
  const inactive = disabled || loading;

  return (
    <Animated.View style={[animated, compact ? { alignSelf: 'flex-start' } : undefined]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!inactive, busy: !!loading }}
        disabled={inactive}
        onPressIn={() => {
          press.value = withTiming(1, { duration: 120 });
          if (!reduce) scale.value = withTiming(0.96, { duration: 110 });
        }}
        onPressOut={() => {
          press.value = withTiming(0, { duration: 260 });
          if (!reduce) scale.value = withSpring(1, { damping: 14, stiffness: 260 });
        }}
        onPress={(e) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onPress?.(e);
        }}
        {...rest}>
        <View className={cn('rounded-2xl', inactive && 'opacity-50')}>
          <View className={cn('min-h-[54px] flex-row items-center justify-center gap-2 overflow-hidden rounded-2xl px-7', container[variant])}>
            {variant === 'primary' ? (
              <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, fill]} />
            ) : null}
            {loading ? (
              <ActivityIndicator color={variant === 'primary' ? colors.canvas : colors.primary} />
            ) : (
              <>
                {icon}
                <Text variant="bodyStrong" className={cn('text-center', label[variant])} style={{ fontFamily: fonts.headingMedium, position: 'relative' }}>
                  {title}
                </Text>
              </>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}
