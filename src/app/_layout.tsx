import '@/global.css';

// One import per weight, so only the files that are used are bundled.
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Epilogue_700Bold } from '@expo-google-fonts/epilogue/700Bold';
import { Epilogue_800ExtraBold } from '@expo-google-fonts/epilogue/800ExtraBold';
import { Epilogue_900Black } from '@expo-google-fonts/epilogue/900Black';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ScribbleTransition } from '@/components/ui/Scribble';
import { useAuth } from '@/hooks/auth';
import { queryClient, wireQueryEnvironment } from '@/lib/queryClient';
import { ThemeProvider, useAppTheme } from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync().catch(() => {});

/**
 * The auth gate. Each group is only reachable in its own state, so a signed-out
 * person can never see app screens and a signed-in person never sees sign-in.
 * The app is patient-only: the auth store never holds a non-patient session.
 * When the state changes (sign in, sign out, expired session) the router moves
 * to the right place by itself.
 */
function Routes() {
  const { isAuthenticated } = useAuth();
  const { scheme } = useAppTheme();

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(patient)" />
        </Stack.Protected>
      </Stack>
      {/* The website's page transition: once on opening, and when signing in or out. */}
      <ScribbleTransition trigger={isAuthenticated ? 'in' : 'out'} />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Epilogue_700Bold,
    Epilogue_800ExtraBold,
    Epilogue_900Black,
  });
  const { hasHydrated } = useAuth();
  // A failed font or storage read must never leave the app on the splash for good:
  // carry on with system fonts, or signed out.
  const [timedOut, setTimedOut] = useState(false);
  const ready = timedOut || ((fontsLoaded || !!fontError) && hasHydrated);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), 6000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => wireQueryEnvironment(), []);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Hold the splash until fonts are in and the saved session has been read:
  // no flash of the wrong screen, no fallback fonts.
  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <Routes />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
