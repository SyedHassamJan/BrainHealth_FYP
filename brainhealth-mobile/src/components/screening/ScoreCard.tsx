import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { Text } from '@/components/ui/Text';
import { markerPosition, ratingTone, RATING_HEADING } from '@/lib/questionnaire';
import { useAppTheme } from '@/theme/ThemeProvider';
import type { Interpretation } from '@/types';

/** A bar that grows to `fraction` of its width when it appears. */
function GrowBar({ fraction, color, height = 8, delay = 0 }: { fraction: number; color: string; height?: number; delay?: number }) {
  const { colors } = useAppTheme();
  const reduce = useReducedMotion();
  const t = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    t.value = reduce ? 1 : withDelay(delay, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [reduce, delay, t]);
  const style = useAnimatedStyle(() => ({ width: `${fraction * t.value * 100}%` }));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: colors.sunken, overflow: 'hidden' }}>
      <Animated.View style={[{ height, borderRadius: height, backgroundColor: color }, style]} />
    </View>
  );
}

/** The whole scale with its published ranges, and a marker where this score falls. */
function Scale({ r }: { r: Interpretation }) {
  const { colors } = useAppTheme();
  const tones = r.ratingKind === 'SEVERITY' ? [colors.sage, colors.peach, colors.rose] : [colors.inkFaint, colors.primary];
  return (
    <View className="gap-2">
      <View style={{ height: 24, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {r.bands.map((b, i) => (
            <View key={b.label} style={{ flex: b.to - b.from + 1, height: 12, borderRadius: 6, backgroundColor: tones[i] }} />
          ))}
        </View>
        <View
          style={{
            position: 'absolute',
            left: `${markerPosition(r) * 100}%`,
            marginLeft: -11,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: colors.ink,
            borderWidth: 4,
            borderColor: colors.surface,
          }}
        />
      </View>
      <View className="gap-1">
        {r.bands.map((b, i) => {
          const here = r.score >= b.from && r.score <= b.to;
          return (
            <View key={b.label} className="flex-row items-center gap-2">
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: tones[i] }} />
              <Text variant={here ? 'label' : 'small'} className={here ? 'text-ink' : undefined}>
                {b.label}: {b.from} to {b.to}
                {here ? '  (you are here)' : ''}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/**
 * One questionnaire result in full: the score out of its maximum, the rating,
 * where it falls on the published scale, the parts it is made of, and what it
 * means in plain words. All text and ranges come from the API
 * (questionnaire/interpretation.ts), so the app, the summary and the therapist
 * website always agree.
 */
export function ScoreCard({ name, subtitle, result: r }: { name: string; subtitle?: string; result: Interpretation }) {
  const { colors } = useAppTheme();
  return (
    <Card className="gap-5">
      <View className="gap-1">
        <Text variant="heading">{name}</Text>
        {subtitle ? <Text variant="small">{subtitle}</Text> : null}
      </View>

      <View
        className="flex-row flex-wrap items-end justify-between gap-4"
        accessible
        accessibilityLabel={`Score ${r.score} ${r.unit}. ${RATING_HEADING[r.ratingKind]}: ${r.rating}. ${r.screenText}.`}>
        <View>
          <Text variant="label">SCORE</Text>
          <Text variant="display" style={{ fontSize: 56, lineHeight: 64, letterSpacing: -3 }}>
            {r.score}
          </Text>
          <Text variant="small">{r.unit}</Text>
        </View>
        <View className="gap-1.5">
          <Text variant="label">{RATING_HEADING[r.ratingKind].toUpperCase()}</Text>
          <Text variant="title">{r.rating}</Text>
        </View>
      </View>
      <Badge label={r.screenText} tone={r.screenPositive ? 'peach' : 'sage'} />

      {r.bands.length ? <Scale r={r} /> : <GrowBar fraction={markerPosition(r)} color={colors.primary} height={12} />}

      {r.parts.length ? (
        <View className="gap-3">
          <Text variant="label">WHERE IT COMES FROM</Text>
          {r.parts.map((p, i) => (
            <View key={p.label} className="gap-1.5" accessible accessibilityLabel={`${p.label}: ${p.score} of ${p.max}`}>
              <View className="flex-row justify-between gap-3">
                <Text variant="small" className="flex-1 text-ink">
                  {p.label}
                </Text>
                <Text variant="small">
                  {p.score} / {p.max}
                </Text>
              </View>
              <GrowBar fraction={p.score / p.max} color={colors.primary} delay={i * 70} />
            </View>
          ))}
        </View>
      ) : null}

      {r.facts.length ? (
        <View className="gap-2">
          {r.facts.map((f) => (
            <View key={f.label} className="flex-row justify-between gap-3">
              <Text variant="small" className="flex-1 text-ink">
                {f.label}
              </Text>
              <Text variant="label">{f.value}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Text variant="body">{r.meaning}</Text>
      <Text variant="small">{r.source}</Text>
    </Card>
  );
}

/** One line: name, score and rating. For lists and the Screening tab. */
export function ScoreLine({ name, when, result: r }: { name: string; when?: string; result: Interpretation }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-1">
        <Text variant="bodyStrong">{name}</Text>
        <Text variant="small">
          {r.score} {r.unit}
          {when ? ` · ${when}` : ''}
        </Text>
      </View>
      <Badge label={r.rating} tone={ratingTone(r)} />
    </View>
  );
}
