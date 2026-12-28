import { File } from 'expo-file-system';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

export type MicPermission = 'unknown' | 'granted' | 'denied';

/**
 * A short microphone recording as base64, with the permission check, a hard
 * length limit and a guard against double taps. The audio stays in memory
 * only long enough to be sent; it is never saved by the app.
 */
export function useShortRecording(maxSeconds = 60) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);
  const [permission, setPermission] = useState<MicPermission>('unknown');
  const busy = useRef(false);
  const onLimit = useRef<(() => void) | null>(null);

  const askPermission = useCallback(async (): Promise<boolean> => {
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      const res = await requestRecordingPermissionsAsync();
      setPermission(res.granted ? 'granted' : 'denied');
      return res.granted;
    } catch {
      setPermission('denied');
      return false;
    }
  }, []);

  const start = useCallback(async (whenLimitReached?: () => void) => {
    if (busy.current || state.isRecording) return false;
    if (permission !== 'granted' && !(await askPermission())) return false;
    busy.current = true;
    try {
      onLimit.current = whenLimitReached ?? null;
      await recorder.prepareToRecordAsync();
      recorder.record();
      return true;
    } finally {
      busy.current = false;
    }
  }, [askPermission, permission, recorder, state.isRecording]);

  /** Stops and returns the recording as base64 (null if nothing usable was recorded). */
  // Reads the recorder's live state (not the render-time snapshot) so the
  // automatic stop at the time limit, which runs from an older closure, still works.
  const stop = useCallback(async (): Promise<string | null> => {
    if (busy.current || !recorder.isRecording) return null;
    busy.current = true;
    try {
      await recorder.stop();
      return recorder.uri ? await new File(recorder.uri).base64() : null;
    } finally {
      busy.current = false;
    }
  }, [recorder]);

  const seconds = Math.floor(state.durationMillis / 1000);
  useEffect(() => {
    if (state.isRecording && seconds >= maxSeconds) onLimit.current?.();
  }, [maxSeconds, seconds, state.isRecording]);

  return { permission, askPermission, isRecording: state.isRecording, seconds, maxSeconds, start, stop };
}
