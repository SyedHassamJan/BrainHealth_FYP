import { Stack } from 'expo-router';

import { useReducedMotion } from 'react-native-reanimated';

import { PushRegistrar } from '@/hooks/push';
import { TourProvider } from '@/tour/TourProvider';

/**
 * The tabs sit at the bottom of the stack; everything else opens on top of them sliding in from the right (so Back reads as going back).
 * The guided tour wraps it all so its overlay can sit above any patient screen.
 */
export default function PatientLayout() {
  const reduce = useReducedMotion();
  return (
    <TourProvider>
    <PushRegistrar />
    <Stack screenOptions={{ headerShown: false, animation: reduce ? 'fade' : 'slide_from_right', animationDuration: 280 }}>
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      {/* The breathing space eases in slowly, like dimming the lights. */}
      <Stack.Screen name="breathe" options={{ animation: 'fade', animationDuration: 600 }} />
    </Stack>
    </TourProvider>
  );
}
