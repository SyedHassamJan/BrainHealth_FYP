import { Download, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Share, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { useDeleteAccount, useExportData } from '@/hooks/profile';
import { getErrorMessage } from '@/lib/errors';
import { useAppTheme } from '@/theme/ThemeProvider';

/** Download a copy of your data, and delete your account (report §13). */
export function DataControls() {
  const { colors } = useAppTheme();
  const exportData = useExportData();
  const del = useDeleteAccount();
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState('');
  const [typed, setTyped] = useState('');

  const download = () =>
    exportData.mutate(undefined, {
      onSuccess: async (data) => {
        try {
          await Share.share({ title: 'My BrainHealth data', message: JSON.stringify(data, null, 2) });
        } catch {
          Alert.alert('Could not open sharing', 'Your data was prepared but your phone could not open the share sheet. Please try again.');
        }
      },
    });

  const deleteNow = () =>
    Alert.alert('Delete your account?', 'Everything you have stored in BrainHealth will be removed for good. This cannot be undone.', [
      { text: 'Keep my account', style: 'cancel' },
      { text: 'Delete for good', style: 'destructive', onPress: () => del.mutate({ password: password || undefined, confirm: 'DELETE' }) },
    ]);

  return (
    <View className="gap-3">
      <Text variant="heading">Your data</Text>
      <Card className="gap-3">
        <Text variant="bodyStrong">Download a copy</Text>
        <Text variant="small">
          Everything stored about you (journal, check-ins, chats, questionnaires, summaries, activities and sharing choices) as one file you can save
          or send to yourself. It contains private information, so keep it somewhere safe.
        </Text>
        {exportData.isError ? (
          <Text variant="small" className="text-support-ink">
            {getErrorMessage(exportData.error)}
          </Text>
        ) : null}
        <Button title="Download my data" variant="soft" compact loading={exportData.isPending} icon={<Download size={16} color={colors.primaryStrong} />} onPress={download} />
      </Card>

      <Card className="gap-3">
        <Text variant="bodyStrong">Delete my account</Text>
        <Text variant="small">
          Removes your account and everything in it. Therapists you shared with will no longer see your records. You may want to download a copy first.
        </Text>
        {confirming ? (
          <View className="gap-3">
            <TextField label="Your password" secure autoCapitalize="none" value={password} onChangeText={setPassword} hint="Leave empty if you only sign in with Google." />
            <TextField label='Type DELETE to confirm' autoCapitalize="characters" value={typed} onChangeText={setTyped} />
            {del.isError ? (
              <Text variant="small" className="text-support-ink">
                {getErrorMessage(del.error)}
              </Text>
            ) : null}
            <Button title="Delete my account" variant="ghost" loading={del.isPending} disabled={typed.trim() !== 'DELETE'} icon={<Trash2 size={16} color={colors.inkSoft} />} onPress={deleteNow} />
            <Button title="Cancel" variant="ghost" compact onPress={() => { setConfirming(false); setPassword(''); setTyped(''); }} />
          </View>
        ) : (
          <Button title="I want to delete my account" variant="ghost" compact onPress={() => setConfirming(true)} />
        )}
      </Card>
    </View>
  );
}
