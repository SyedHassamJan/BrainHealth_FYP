import { ShieldCheck } from 'lucide-react-native';
import { View } from 'react-native';

import { CameraSetting } from '@/components/privacy/CameraSetting';
import { PushSetting } from '@/components/privacy/PushSetting';
import { DataControls } from '@/components/privacy/DataControls';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { EmptyState, ErrorNote, LoadingState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { usePrivacy } from '@/hooks/guardian';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';

const ROLE: Record<string, string> = { THERAPIST: 'Therapist', GUARDIAN: 'Guardian', ADMIN: 'BrainHealth admin' };
const WHEN = { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' } as const;

/**
 * Transparency: every sharing decision the patient made (consent records) and
 * every time a therapist, guardian or admin opened their records (access log).
 */
export default function PrivacyScreen() {
  const q = usePrivacy();

  return (
    <Screen refreshing={q.isRefetching} onRefresh={() => q.refetch()}>
      <PageHeader back title="Privacy and sharing" subtitle="Your settings, who you share with, and who has looked at your records." />
      <CameraSetting />
      <PushSetting />
      {q.isPending ? <LoadingState /> : null}
      {q.isError ? <ErrorNote message={getErrorMessage(q.error)} onRetry={() => q.refetch()} /> : null}

      {q.data ? (
        <>
          <View className="gap-3">
            <Text variant="heading">Your choices</Text>
            {q.data.consents.length === 0 ? <Text variant="small">You have not shared your records with anyone.</Text> : null}
            {q.data.consents.map((c) => (
              <Card key={c.id} className="gap-2">
                <View className="flex-row flex-wrap items-center justify-between gap-2">
                  <Text variant="bodyStrong">
                    {c.title ?? `${c.type === 'GUARDIAN_SHARING' ? 'Guardian' : 'Therapist'}: ${c.withName}`}
                  </Text>
                  <Badge label={c.active ? 'Active' : 'Ended'} tone={c.active ? 'sage' : 'neutral'} />
                </View>
                {c.items.length ? <Text variant="small">Shared: {c.items.join(', ')}</Text> : null}
                <Text variant="small">
                  From {formatDate(c.grantedAt)}
                  {c.revokedAt ? ` to ${formatDate(c.revokedAt)}` : ''}
                </Text>
              </Card>
            ))}
          </View>

          <View className="gap-3">
            <Text variant="heading">Who looked at your records</Text>
            {q.data.accessLog.length === 0 ? (
              <EmptyState icon={ShieldCheck} title="No one yet" message="When a therapist or guardian opens something you shared, it is listed here." />
            ) : (
              <Card className="gap-3">
                {q.data.accessLog.map((l, i) => (
                  <View key={l.id} className={i ? 'gap-0.5 border-t border-line pt-3' : 'gap-0.5'}>
                    <Text variant="body">
                      {l.actorName}
                      {l.actorRole && ROLE[l.actorRole] ? ` (${ROLE[l.actorRole]})` : ''}
                    </Text>
                    <Text variant="small">
                      {l.description}
                      {l.outcome === 'denied' ? ' (not allowed, nothing was shown)' : ''} · {formatDate(l.at, WHEN)}
                    </Text>
                  </View>
                ))}
              </Card>
            )}
          </View>
        </>
      ) : null}

      <DataControls />
    </Screen>
  );
}
