import { Bell } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconBubble } from '@/components/ui/feedback';
import { Text } from '@/components/ui/Text';
import { openPhoneSettings, usePushStatus } from '@/hooks/push';

/** Whether this phone gets notifications, and why not if it doesn't. Pushes never show health details. */
export function PushSetting() {
  const q = usePushStatus();
  const s = q.data;
  const detail = !s
    ? 'Turns on after your welcome tour.'
    : s.state === 'on'
      ? 'On. Lock-screen messages never show what you wrote or how you feel, only "Open BrainHealth to see it".'
      : s.state === 'denied'
        ? "Off. You chose not to allow notifications. You can change this in your phone's settings."
        : s.reason;
  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-4">
        <IconBubble icon={Bell} tone="primary" />
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong">Phone notifications</Text>
          <Text variant="small">{detail}</Text>
        </View>
      </View>
      {s?.state === 'denied' ? <Button title="Open phone settings" variant="soft" compact onPress={openPhoneSettings} /> : null}
      {s?.state === 'unavailable' ? <Button title="Try again" variant="ghost" compact loading={q.isFetching} onPress={() => q.refetch()} /> : null}
    </Card>
  );
}
