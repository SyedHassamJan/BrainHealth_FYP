import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useAppTheme } from '@/theme/ThemeProvider';
import { scribbleColors } from '@/theme/tokens';

/** Both drawings are the website's own paths (TransitionScribble.tsx and Features.tsx). */
const SCRIBBLE =
  'M299.654 453.865C505.574 319.225 711.494 184.585 836.054 109.945C960.614 35.3048 997.574 24.7448 944.014 110.385C890.454 196.025 745.254 378.185 571.454 634.385C397.654 890.585 199.654 1215.3 110.854 1382.58C22.0544 1549.86 48.4544 1549.86 77.8944 1540.62C107.334 1531.38 139.014 1512.9 367.854 1319.9C596.694 1126.9 1021.73 759.945 1255.21 555.065C1488.69 350.185 1517.73 318.505 1527.41 306.145C1537.09 293.785 1526.53 301.705 1346.85 618.625C1167.17 935.545 818.694 1561.22 635.214 1896.74C451.734 2232.26 443.814 2258.66 447.654 2268.3C451.494 2277.94 467.334 2270.02 511.134 2236.9C554.934 2203.78 626.214 2145.7 966.534 1817.46C1306.85 1489.22 1914.05 892.585 2263.81 557.505C2613.57 222.425 2687.49 166.985 2741.41 129.185C2795.33 91.3848 2827.01 72.9048 2843.33 67.3448C2859.65 61.7848 2859.65 69.7048 2849.09 96.2248C2838.53 122.745 2817.41 167.625 2584.77 544.505C2352.13 921.385 1370.37 2165.43 1139.25 2537.83C908.134 2910.23 902.854 2926.07 902.774 2939.51C902.694 2952.95 907.974 2963.51 1255.21 2613.87C1602.45 2264.23 2829.73 1017.54 2903.53 1071.46C2977.33 1125.38 2176.12 2817.04 2128 3037C2079.88 3256.96 2911.24 2018.56 3172 1793';
const SCRIBBLE_LENGTH = 20_040;
const UNDERLINE =
  'M2 26C41.0237 23.1556 79.9927 19.9419 118.634 15.5521C169.106 9.98633 227.314 2.42393 275.206 2C280.46 2.57436 264.768 4.99488 262.462 5.55556C257.837 6.43078 252.529 7.47009 247.317 8.59146C239.594 10.3556 212.496 15.8393 226.932 19.8051C239.594 22.6359 263.663 21.9521 280.978 21.3504C314.817 19.9829 349.311 16.7419 383.204 14.7863C465.931 9.5077 549.191 10.547 632 14.1436';
const UNDERLINE_LENGTH = 745;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const START_MS = 80;
const IN_MS = 520;
const OUT_MS = 820;

/**
 * The website's page transition: a marker line scribbles across the screen and
 * wipes away. Used only at big moments (opening the app, signing in or out); on
 * every screen change it would get in the way. Never blocks touches, and is
 * skipped when the phone's "reduce motion" setting is on.
 */
export function ScribbleTransition({ trigger }: { trigger: string }) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [color, setColor] = useState<string>(scribbleColors[0]);
  const offset = useSharedValue(SCRIBBLE_LENGTH);
  const width = useSharedValue(126);

  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.quad);
    // A moment for the new screen to mount first, as on the website.
    const start = setTimeout(() => {
      setColor(scribbleColors[Math.floor(Math.random() * scribbleColors.length)]!);
      setVisible(true);
      offset.value = SCRIBBLE_LENGTH;
      width.value = 126;
      offset.value = withSequence(withTiming(0, { duration: IN_MS, easing: ease }), withTiming(-SCRIBBLE_LENGTH, { duration: OUT_MS, easing: ease }));
      width.value = withSequence(withTiming(260, { duration: IN_MS, easing: ease }), withTiming(95, { duration: OUT_MS, easing: ease }));
    }, START_MS);
    const done = setTimeout(() => setVisible(false), START_MS + IN_MS + OUT_MS + 60);
    return () => {
      clearTimeout(start);
      clearTimeout(done);
      cancelAnimation(offset);
      cancelAnimation(width);
    };
  }, [trigger, reduce, offset, width]);

  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value, strokeWidth: width.value }));
  if (!visible) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ position: 'absolute', left: '-50%', top: '-50%', width: '200%', height: '200%' }}>
        <Svg width="100%" height="100%" viewBox="0 0 3222 3114" preserveAspectRatio="none">
          <AnimatedPath animatedProps={props} d={SCRIBBLE} stroke={color} strokeLinecap="round" fill="none" strokeDasharray={[SCRIBBLE_LENGTH, SCRIBBLE_LENGTH]} />
        </Svg>
      </View>
    </View>
  );
}

/** The hand-drawn underline from the website's headings. Draws itself in once, across the width of its parent. */
export function Squiggle({ delay = 260 }: { delay?: number }) {
  const { colors } = useAppTheme();
  const reduce = useReducedMotion();
  const offset = useSharedValue(reduce ? 0 : UNDERLINE_LENGTH);

  useEffect(() => {
    offset.value = reduce ? 0 : withDelay(delay, withTiming(0, { duration: 900, easing: Easing.out(Easing.quad) }));
    return () => cancelAnimation(offset);
  }, [reduce, delay, offset]);

  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <View pointerEvents="none" style={{ height: 12, marginTop: -2, minWidth: 110 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 634 28" preserveAspectRatio="none">
        <AnimatedPath animatedProps={props} d={UNDERLINE} stroke={colors.primary} strokeWidth={6} strokeLinecap="round" fill="none" strokeDasharray={[UNDERLINE_LENGTH, UNDERLINE_LENGTH]} />
      </Svg>
    </View>
  );
}
