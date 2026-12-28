import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Fade } from '@/components/ui/motion';
import { Text } from '@/components/ui/Text';
import { cn } from '@/lib/cn';
import { useAppTheme } from '@/theme/ThemeProvider';
import type { QuestionnaireDefinition } from '@/types';

/** Long enough to see the choice register before the next question appears. */
const ADVANCE_MS = 280;
/** MDQ question 1 covers items 1-13; its stem does not apply to the questions after them. */
const MDQ_STEM_ITEMS = 13;

/**
 * Renders one standardized instrument (item wording and options are the
 * published clinical text, never reworded here), one question at a time:
 * choosing an answer moves on by itself, Back always works, and progress is
 * always visible, so no question can be missed by accident.
 */
export function QuestionnaireForm({
  definition,
  submitting,
  error,
  onSubmit,
}: {
  definition: QuestionnaireDefinition;
  submitting: boolean;
  error?: string;
  onSubmit: (answers: number[]) => void;
}) {
  const { colors } = useAppTheme();
  const total = definition.items.length;
  const [answers, setAnswers] = useState<(number | null)[]>(() => definition.items.map(() => null));
  const [index, setIndex] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const options = definition.itemOptions?.[String(index)] ?? definition.options;
  const value = answers[index] ?? null;
  const last = index === total - 1;
  const go = (to: number) => {
    clearTimeout(timer.current);
    setIndex(to);
  };
  const choose = (v: number) => {
    Haptics.selectionAsync().catch(() => {});
    setAnswers((a) => a.map((x, j) => (j === index ? v : x)));
    clearTimeout(timer.current);
    if (!last) timer.current = setTimeout(() => setIndex(index + 1), ADVANCE_MS);
  };

  return (
    <View className="gap-5">
      <View className="gap-2" accessible accessibilityRole="progressbar" accessibilityLabel={`Question ${index + 1} of ${total}`}>
        <Text variant="label">
          Question {index + 1} of {total}
        </Text>
        <View className="h-2 overflow-hidden rounded-full bg-sunken">
          <View className="h-full rounded-full bg-primary" style={{ width: `${((index + 1) / total) * 100}%` }} />
        </View>
      </View>

      {definition.type !== 'MDQ' || index < MDQ_STEM_ITEMS ? <Text variant="small">{definition.instructions}</Text> : null}

      <Fade key={index}>
        <Card className="gap-5">
          <Text variant="heading">{definition.items[index]}</Text>
          <View className="gap-2.5" accessibilityRole="radiogroup">
            {options.map((o) => {
              const selected = value === o.value;
              return (
                <Pressable
                  key={o.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={o.label}
                  disabled={submitting}
                  onPress={() => choose(o.value)}>
                  <View className={cn('min-h-[54px] flex-row items-center justify-between gap-3 rounded-2xl border px-5 py-3', selected ? 'border-ink bg-ink' : 'border-line bg-canvas')}>
                    <Text variant="bodyStrong" className={cn('flex-1', selected ? 'text-canvas' : 'text-ink')}>
                      {o.label}
                    </Text>
                    {selected ? <Check size={20} color={colors.canvas} strokeWidth={2.4} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>
      </Fade>

      {error ? (
        <Text variant="small" className="text-support-ink">
          {error}
        </Text>
      ) : null}

      <View className="flex-row gap-3">
        {index > 0 ? (
          <View className="flex-1">
            <Button title="Back" variant="ghost" disabled={submitting} onPress={() => go(index - 1)} />
          </View>
        ) : null}
        {last ? (
          <View style={{ flex: 1.7 }}>
            <Button title="See my score" loading={submitting} disabled={value === null} onPress={() => onSubmit(answers as number[])} />
          </View>
        ) : value !== null ? (
          <View className="flex-1">
            <Button title="Next" variant="soft" onPress={() => go(index + 1)} />
          </View>
        ) : null}
      </View>
      {definition.note && (index === 0 || last) ? <Text variant="small">{definition.note}</Text> : null}
    </View>
  );
}
