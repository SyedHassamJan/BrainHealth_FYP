import * as Haptics from 'expo-haptics';
import { memo, useCallback, useEffect, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Picture } from '@/components/intro/Picture';
import { Text } from '@/components/ui/Text';
import { cn } from '@/lib/cn';
import { FIRST_TILES, liftMore, TILE_COUNT, type Puzzle } from '@/lib/intro';
import { useAppTheme } from '@/theme/ThemeProvider';
import { softShadow } from '@/theme/tokens';

/** One cover tile. It fades away when lifted; no flip, no bounce. */
const Tile = memo(function Tile({ index, size, open, onLift }: { index: number; size: number; open: boolean; onLift: (i: number) => void }) {
  const { colors } = useAppTheme();
  const reduce = useReducedMotion();
  const cover = useSharedValue(open ? 0 : 1);
  useEffect(() => {
    const to = open ? 0 : 1;
    cover.value = reduce ? to : withTiming(to, { duration: 550, easing: Easing.inOut(Easing.quad) });
  }, [open, reduce, cover]);
  const style = useAnimatedStyle(() => ({ opacity: cover.value }));

  return (
    <Animated.View
      pointerEvents={open ? 'none' : 'auto'}
      style={[{ position: 'absolute', left: (index % 3) * size, top: Math.floor(index / 3) * size, width: size, height: size }, style]}>
      <Pressable
        accessible={!open}
        accessibilityRole="button"
        accessibilityLabel={`Lift tile ${index + 1} of ${TILE_COUNT}`}
        onPress={() => onLift(index)}
        style={{ flex: 1, borderWidth: 1.5, borderColor: colors.surface, backgroundColor: index % 2 ? colors.lavenderSoft : colors.primarySoft }}
      />
    </Animated.View>
  );
});

/**
 * "What is in the picture?" Lift tiles to peek, then choose one of three
 * answers. There is no timer, score or way to lose: a guess that was not it
 * simply shows more of the picture. Nothing is recorded.
 */
export function PicturePuzzle({ puzzle, onSolved }: { puzzle: Puzzle; onSolved: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Whatever height the words and buttons (about 450) leave, so the answers are in view without scrolling.
  const room = height - insets.top - insets.bottom - 450;
  const tile = Math.floor(Math.min(width - 96, Math.max(150, Math.min(room, 280))) / 3);
  const [open, setOpen] = useState<readonly number[]>(FIRST_TILES);
  const [tried, setTried] = useState<readonly string[]>([]);
  const solved = tried.includes(puzzle.answer);

  const lift = useCallback((i: number) => setOpen((o) => (o.includes(i) ? o : [...o, i])), []);

  const guess = (option: string) => {
    Haptics.selectionAsync().catch(() => {});
    setTried((t) => [...t, option]);
    if (option === puzzle.answer) {
      setOpen((o) => liftMore(o, TILE_COUNT));
      onSolved();
    } else {
      setOpen((o) => liftMore(o));
    }
  };

  const message = solved
    ? `Yes, it's ${puzzle.answer.toLowerCase()}. Nicely spotted.`
    : tried.length
      ? `Not that one. Here is a little more to see. ${puzzle.clue}`
      : `Clue: ${puzzle.clue}`;

  return (
    <View className="gap-4">
      <View style={[{ alignSelf: 'center', borderRadius: 26 }, softShadow]}>
        <View style={{ width: tile * 3, height: tile * 3, borderRadius: 26, overflow: 'hidden' }}>
          <View accessible accessibilityRole="image" accessibilityLabel={solved ? `The picture: ${puzzle.answer}` : 'A picture, partly covered'}>
            <Picture id={puzzle.picture} size={tile * 3} />
          </View>
          {Array.from({ length: TILE_COUNT }, (_, i) => (
            <Tile key={i} index={i} size={tile} open={open.includes(i)} onLift={lift} />
          ))}
        </View>
      </View>

      {/* Room for two lines, so the answers do not jump when the words change. */}
      <View accessibilityLiveRegion="polite" className="min-h-[50px] justify-center">
        <Text variant="body" className="text-center">
          {message}
        </Text>
      </View>

      {/* Side by side when they fit; they wrap when the phone's text size is large. */}
      <View className="flex-row flex-wrap gap-2.5">
        {puzzle.options.map((option) => {
          const isAnswer = solved && option === puzzle.answer;
          const disabled = solved || tried.includes(option);
          return (
            <Pressable key={option} accessibilityRole="button" accessibilityState={{ disabled, selected: isAnswer }} disabled={disabled} onPress={() => guess(option)} style={{ flexGrow: 1 }}>
              <View
                className={cn(
                  'min-h-[50px] items-center justify-center rounded-2xl border px-2.5',
                  isAnswer ? 'border-primary bg-primary-soft' : 'border-line bg-surface',
                  disabled && !isAnswer && 'opacity-50',
                )}>
                <Text variant="bodyStrong" className={isAnswer ? 'text-primary-strong' : 'text-ink'}>
                  {option}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
