import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import api from '@/api';

const TOKEN_KEY = 'bh.pushToken';

export type PushStatus =
  | { state: 'on' }
  | { state: 'denied' }
  /** Not possible in this build (Expo Go on Android, a simulator, or no EAS project id yet). */
  | { state: 'unavailable'; reason: string };

/** Shown while the app is open: a quiet banner, no sound. */
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

function projectId(): string | undefined {
  return (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId ?? Constants.easConfig?.projectId;
}

/** Why push can't work in this build, or null if it can. */
export function pushUnavailableReason(): string | null {
  if (Platform.OS === 'web') return 'Not available on the web.';
  if (!Device.isDevice) return 'Needs a real phone, not a simulator.';
  if (Platform.OS === 'android' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return 'Not available in Expo Go on Android. It works in a development or store build.';
  }
  if (!projectId()) return 'This build is not linked to an Expo project yet (run "eas init").';
  return null;
}

/**
 * Asks for permission (once; the OS remembers the answer), gets this phone's
 * Expo push token and registers it with the API. Safe to call on every launch.
 * Push messages never carry health details: the server sends neutral text.
 */
export async function registerForPush(): Promise<PushStatus> {
  const reason = pushUnavailableReason();
  if (reason) return { state: 'unavailable', reason };
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'BrainHealth',
        importance: Notifications.AndroidImportance.DEFAULT,
        lightColor: '#7FB3A8',
      });
    }
    const current = await Notifications.getPermissionsAsync();
    const granted = current.granted || (current.canAskAgain && (await Notifications.requestPermissionsAsync()).granted);
    if (!granted) return { state: 'denied' };
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: projectId() });
    await api.post('/notification/push-token', { token, platform: Platform.OS });
    await AsyncStorage.setItem(TOKEN_KEY, token);
    return { state: 'on' };
  } catch (e) {
    console.warn('[push] registration failed:', (e as Error).message);
    return { state: 'unavailable', reason: "Couldn't turn on notifications just now. We'll try again next time you open the app." };
  }
}

/** On sign-out: the next person on this phone must not get this person's notifications. Never throws. */
export async function unregisterPushToken(): Promise<void> {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (!token) return;
    await AsyncStorage.removeItem(TOKEN_KEY);
    await api.delete('/notification/push-token', { data: { token } });
  } catch {
    // Offline: the server drops the token when the next person signs in on this phone, or when Expo reports it gone.
  }
}

/** Calls `open` when the person taps one of our notifications (also when it launched the app). */
export function onNotificationTap(open: () => void): () => void {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener(() => open());
  const last = Notifications.getLastNotificationResponse();
  if (last) {
    Notifications.clearLastNotificationResponse();
    open();
  }
  return () => sub.remove();
}
