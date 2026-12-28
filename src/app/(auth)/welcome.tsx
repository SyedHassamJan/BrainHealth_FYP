import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, Pressable, ScrollView, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { PicturePuzzle } from '@/components/intro/PicturePuzzle';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/controls';
import { BreathingOrb, SupportBanner } from '@/components/ui/feedback';
import { Reveal, WordsIn } from '@/components/ui/motion';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { firstName } from '@/lib/format';
import { AGE_RANGES, INTERESTS, pickPuzzles } from '@/lib/intro';
import { useIntroStore } from '@/store/introStore';
import { useAppTheme } from '@/theme/ThemeProvider';

const HELLO = 0;
const NAME = 1;
const AGE = 2;
const INTEREST = 3;
const FIRST_PUZZLE = 4;
const LAST = 6;
const FADE_OUT_MS = 200;

const PUZZLE_TITLES = ['A little picture game', 'Now somewhere in nature', 'And one last picture'];

/**
 * The introduction for anyone who is signed out: a hello, three optional
 * questions, a short picture game, then sign-up with the name filled in.
 * "Skip to sign in" and a way to reach a person are on every page.
 *
 * One route with one backdrop: only the page content fades, so moving between
 * pages never reloads the screen. It sits in the (auth) group, which the root
 * layout removes while someone is signed in.
 */
export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const reduce = useReducedMotion();
  const { draft, setDraft, toggleInterest } = useIntroStore();
  const [puzzles] = useState(() => pickPuzzles());
  const [page, setPage] = useState(HELLO);
  const [solved, setSolved] = useState(false);
  const [support, setSupport] = useState(false);

  const shown = useSharedValue(1);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const go = useCallback(
    (to: number) => {
      if (timer.current) return; // already turning the page: a second tap must not skip one
      Keyboard.dismiss();
      const turn = () => {
        timer.current = null;
        setPage(to);
        setSolved(false);
      };
      if (reduce) return turn();
      shown.value = withTiming(0, { duration: FADE_OUT_MS, easing: Easing.out(Easing.quad) });
      timer.current = setTimeout(() => {
        turn();
        shown.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.quad) });
      }, FADE_OUT_MS + 20);
    },
    [reduce, shown],
  );

  // Android's back button turns back a page instead of closing the app.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (support) setSupport(false);
        else if (page > HELLO) go(page - 1);
        else return false;
        return true;
      });
      return () => sub.remove();
    }, [support, page, go]),
  );

  const name = firstName(draft.name);
  const answered = page === NAME ? !!name : page === AGE ? !!draft.age : draft.interests.length > 0;
  const toSignUp = () => router.push('/sign-up');

  let action = { title: answered ? 'Continue' : 'Skip this question', quiet: !answered, onPress: () => go(page + 1) };
  if (support) action = { title: 'Back to where I was', quiet: true, onPress: () => setSupport(false) };
  else if (page === HELLO) action = { title: "Let's begin", quiet: false, onPress: () => go(NAME) };
  else if (page >= FIRST_PUZZLE && !solved) action = { title: 'Skip the game', quiet: true, onPress: toSignUp };
  else if (page === LAST) action = { title: 'Create my account', quiet: false, onPress: toSignUp };
  else if (page >= FIRST_PUZZLE) action = { title: 'Next picture', quiet: false, onPress: () => go(page + 1) };

  return (
    <Screen
      ambient="water"
      scroll={false}
      footer={
        <View className="gap-3">
          <Button title={action.title} variant={action.quiet ? 'soft' : 'primary'} onPress={action.onPress} />
          {support ? null : (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                Keyboard.dismiss();
                setSupport(true);
              }}
              className="items-center py-1">
              <Text variant="bodyStrong">
                Need to talk to someone now?
              </Text>
            </Pressable>
          )}
        </View>
      }>
      <View className="min-h-[44px] flex-row items-center justify-between">
        {page > HELLO && !support ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={12} onPress={() => go(page - 1)} className="h-11 w-11 justify-center">
            <ChevronLeft size={24} color={colors.ink} strokeWidth={1.8} />
          </Pressable>
        ) : (
          <Text variant="label" className="text-primary-strong">
            BRAINHEALTH
          </Text>
        )}
        {page > HELLO && !support ? (
          <View accessible accessibilityLabel={`Step ${page} of ${LAST}`} className="flex-row gap-1.5">
            {Array.from({ length: LAST }, (_, i) => (
              <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary, opacity: i < page ? 1 : 0.25 }} />
            ))}
          </View>
        ) : null}
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.push('/sign-in')} className="min-h-[44px] justify-center">
          <Text variant="bodyStrong">Skip to sign in</Text>
        </Pressable>
      </View>

      <Animated.View style={[{ flex: 1 }, fade]}>
        <ScrollView
          key={support ? 'support' : page}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingTop: 16, paddingBottom: 16, gap: 20 }}>
          {support ? (
            <SupportBanner message="You can call now, before doing anything else here. You do not need an account." />
          ) : page === HELLO ? (
            <View className="flex-1 justify-center gap-8">
              <View className="items-center">
                <BreathingOrb size={132} />
              </View>
              <WordsIn>Hello. It is good to have you here.</WordsIn>
              <Reveal index={8}>
                <Text variant="body" className="text-ink-soft">
                  A few small questions and a short picture game, then you can create your space. Every question is optional, and there is no rush.
                </Text>
              </Reveal>
            </View>
          ) : page === NAME ? (
            <>
              <WordsIn>What should we call you?</WordsIn>
              <Reveal index={4}>
                <TextField
                  label="Your name or nickname"
                  placeholder="Any name you like"
                  autoComplete="name"
                  textContentType="name"
                  maxLength={60}
                  returnKeyType="next"
                  value={draft.name}
                  onChangeText={(v) => setDraft({ name: v })}
                  onSubmitEditing={() => go(AGE)}
                />
              </Reveal>
            </>
          ) : page === AGE ? (
            <>
              <WordsIn>{name ? `Nice to meet you, ${name}. How old are you?` : 'How old are you?'}</WordsIn>
              <Reveal index={4}>
                <View className="gap-5">
                  <Text variant="body" className="text-ink-soft">
                    A rough range is plenty. It stays on this phone.
                  </Text>
                  <View className="flex-row flex-wrap gap-3">
                    {AGE_RANGES.map((a) => (
                      <Chip key={a} label={a} selected={draft.age === a} onPress={() => setDraft({ age: draft.age === a ? null : a })} />
                    ))}
                  </View>
                  {draft.age === 'Under 18' ? (
                    <Card tone="lavender">
                      <Text variant="small" className="text-ink">
                        Thank you for telling us. If there is an adult you trust, it can help to let them know you are using BrainHealth.
                      </Text>
                    </Card>
                  ) : null}
                </View>
              </Reveal>
            </>
          ) : page === INTEREST ? (
            <>
              <WordsIn>What do you enjoy?</WordsIn>
              <Reveal index={4}>
                <View className="gap-5">
                  <Text variant="body" className="text-ink-soft">
                    Choose as many as you like, including things you used to enjoy. We use them for small ideas on your Home screen. They stay on this phone.
                  </Text>
                  <View className="flex-row flex-wrap gap-3">
                    {INTERESTS.map((i) => (
                      <Chip key={i.id} label={i.label} selected={draft.interests.includes(i.id)} onPress={() => toggleInterest(i.id)} />
                    ))}
                  </View>
                </View>
              </Reveal>
            </>
          ) : (
            <>
              <View className="gap-2">
                <WordsIn variant="title">{PUZZLE_TITLES[page - FIRST_PUZZLE]!}</WordsIn>
                <Text variant="small">
                  {page === FIRST_PUZZLE ? 'Just for fun, not a test. ' : ''}Tap the tiles to peek, then choose what you see.
                </Text>
              </View>
              <PicturePuzzle puzzle={puzzles[page - FIRST_PUZZLE]!} onSolved={() => setSolved(true)} />
            </>
          )}
        </ScrollView>
      </Animated.View>
    </Screen>
  );
}
