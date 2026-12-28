import { Mic, Square } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useShortRecording } from '@/hooks/recorder';
import { useTranscribe } from '@/hooks/screening';
import { getErrorMessage } from '@/lib/errors';
import { useAppTheme } from '@/theme/ThemeProvider';

/**
 * "Speak instead of typing" for a text answer (report §2.3: speech-to-text is
 * an accessibility aid). The words are put into the text box for the patient
 * to check and correct before anything is saved. Nothing here is scored, and
 * neither the audio nor the transcript is stored by this step.
 */
export function DictateButton({ onText, onCrisis }: { onText: (text: string) => void; onCrisis?: () => void }) {
  const { colors } = useAppTheme();
  const rec = useShortRecording(60);
  const transcribe = useTranscribe();
  const [error, setError] = useState<string | null>(null);

  const finish = async () => {
    try {
      const audio = await rec.stop();
      if (!audio) return setError("That recording didn't save. Please try again.");
      transcribe.mutate(
        { audio },
        {
          onSuccess: (r) => {
            if (!r.transcript.trim()) return setError("We couldn't hear any words. You can try again or type instead.");
            onText(r.transcript.trim());
            if (r.crisisFlag) onCrisis?.();
          },
          onError: (e) => setError(getErrorMessage(e, "We couldn't turn that into text. You can type instead.")),
        },
      );
    } catch {
      setError('Something went wrong with the recording. You can type instead.');
    }
  };

  const begin = async () => {
    setError(null);
    const ok = await rec.start(finish);
    if (!ok && rec.permission === 'denied') setError('denied');
  };

  if (error === 'denied') {
    return (
      <View className="gap-2">
        <Text variant="small">Microphone access is off. You can turn it on in settings, or type instead.</Text>
        <Button title="Open settings" variant="ghost" compact onPress={() => Linking.openSettings()} />
      </View>
    );
  }

  return (
    <View className="gap-1">
      {transcribe.isPending ? (
        <Button title="Turning your words into text…" variant="ghost" compact loading onPress={() => undefined} />
      ) : rec.isRecording ? (
        <Button
          title={`Stop · ${rec.seconds}s / ${rec.maxSeconds}s`}
          variant="soft"
          compact
          icon={<Square size={14} color={colors.rose} fill={colors.rose} />}
          onPress={finish}
        />
      ) : (
        <Button title="Speak instead of typing" variant="ghost" compact icon={<Mic size={16} color={colors.primaryStrong} />} onPress={begin} />
      )}
      {error ? (
        <Text variant="small" className="text-support-ink">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
