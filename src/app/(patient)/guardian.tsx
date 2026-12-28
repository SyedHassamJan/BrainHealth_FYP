import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import { Alert, Share, View } from 'react-native';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorNote, LoadingState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { Badge, Checkbox } from '@/components/ui/controls';
import { useCreateGuardianInvite, useGuardianAccess, useRemoveGuardianAccess, useSetGuardianPermissions } from '@/hooks/guardian';
import { useProfile, useSetGuardian } from '@/hooks/profile';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import type { GuardianLink, GuardianPermissionKey } from '@/types';

const schema = z.object({
  guardianEmail: z.string().min(1, 'Please enter their email').email('That email does not look quite right'),
  guardianName: z.string().trim().optional(),
  guardianPhone: z.string().trim().optional(),
  relationship: z.string().trim().optional(),
});
type Values = z.infer<typeof schema>;

function GuardianForm({ current, onSaved }: { current?: GuardianLink | null; onSaved: () => void }) {
  const save = useSetGuardian();
  const { control, handleSubmit } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      guardianEmail: current?.guardianEmail ?? '',
      guardianName: current?.guardianName ?? '',
      guardianPhone: current?.guardianPhone ?? '',
      relationship: current?.relationship ?? '',
    },
  });

  const onSubmit = (v: Values) =>
    save.mutate(
      {
        guardianEmail: v.guardianEmail.trim().toLowerCase(),
        ...(v.guardianName ? { guardianName: v.guardianName } : {}),
        ...(v.guardianPhone ? { guardianPhone: v.guardianPhone } : {}),
        ...(v.relationship ? { relationship: v.relationship } : {}),
      },
      { onSuccess: onSaved },
    );

  return (
    <View className="gap-5">
      <Card tone="lavender" className="gap-2">
        <Text variant="bodyStrong">Only add someone you trust</Text>
        <Text variant="small" className="text-ink">
          Each week, a short wellness summary is emailed to this person: how your check-ins and journaling have gone, and whether you may have needed extra support. It never includes what you wrote. After saving, you can also choose a daily email, or an email if you may be in crisis. If you change the email to someone else, your choices start again from off.
        </Text>
      </Card>
      <Card className="gap-5 p-5">
        <Controller control={control} name="guardianEmail" render={({ field, fieldState }) => (
          <TextField label="Their email" autoCapitalize="none" keyboardType="email-address" autoComplete="email" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />
        )} />
        <Controller control={control} name="guardianName" render={({ field }) => (
          <TextField label="Their name (optional)" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
        )} />
        <Controller control={control} name="relationship" render={({ field }) => (
          <TextField label="Relationship (optional)" placeholder="Parent, sibling, friend…" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
        )} />
        <Controller control={control} name="guardianPhone" render={({ field }) => (
          <TextField label="Their phone (optional)" keyboardType="phone-pad" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
        )} />
        {save.isError ? <Text variant="small" className="text-support-ink">{getErrorMessage(save.error)}</Text> : null}
        <Button title={current ? 'Update' : 'Save'} loading={save.isPending} onPress={handleSubmit(onSubmit)} />
      </Card>
    </View>
  );
}

/** Including the patient's words only makes sense with the crisis email on, so the two ticks follow each other. */
function toggle(chosen: GuardianPermissionKey[], key: GuardianPermissionKey, on: boolean): GuardianPermissionKey[] {
  if (on) return [...new Set([...chosen, key, ...(key === 'CRISIS_WORDS' ? (['CRISIS_ALERT'] as const) : [])])];
  return chosen.filter((k) => k !== key && !(key === 'CRISIS_ALERT' && k === 'CRISIS_WORDS'));
}

/** What the guardian may see or be emailed: the patient ticks each one. Nothing is on until they do. */
function SharingCard() {
  const q = useGuardianAccess();
  const save = useSetGuardianPermissions();
  // null = not edited yet, so the saved choice shows.
  const [edited, setChosen] = useState<GuardianPermissionKey[] | null>(null);
  const saved = q.data?.link?.permissions ?? [];
  const chosen = edited ?? saved;
  if (!q.data?.link) return null;
  const changed = [...chosen].sort().join() !== [...saved].sort().join();
  return (
    <Card className="gap-4">
      <View className="gap-1">
        <Text variant="heading">What they can see and be told</Text>
        <Text variant="small">You decide. They can never open your journal, chats, check-in notes or questionnaire answers. What you wrote is only ever sent if you tick the last choice.</Text>
      </View>
      {q.data.permissionOptions.map((o) => (
        <View key={o.key} className="gap-1">
          <Checkbox
            label={o.label}
            checked={chosen.includes(o.key)}
            onChange={(on) => setChosen(toggle(chosen, o.key, on))}
          />
          <Text variant="small" className="pl-9">
            {o.detail}
          </Text>
        </View>
      ))}
      {save.isError ? <ErrorNote message={getErrorMessage(save.error)} /> : null}
      {changed ? <Button title="Save my choices" loading={save.isPending} onPress={() => save.mutate(chosen)} /> : null}
      {!changed && save.isSuccess ? <Text variant="small">Saved. You can change this any time.</Text> : null}
    </Card>
  );
}

/** Invite the guardian to their own account (website), or remove their access. */
function AccountCard() {
  const q = useGuardianAccess();
  const invite = useCreateGuardianInvite();
  const remove = useRemoveGuardianAccess();
  const link = q.data?.link;
  if (q.isPending) return <LoadingState />;
  if (q.isError) return <ErrorNote message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />;
  if (!link) return null;
  const who = link.guardianName || link.guardianEmail;

  if (link.account) {
    return (
      <Card className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text variant="heading">Their account</Text>
          <Badge label="Joined" tone="sage" />
        </View>
        <Text variant="small">
          {link.account.name ?? who} joined{link.account.acceptedAt ? ` on ${formatDate(link.account.acceptedAt)}` : ''}. They see only what you ticked above, and can add things they notice.
        </Text>
        {remove.isError ? <ErrorNote message={getErrorMessage(remove.error)} /> : null}
        <Button
          title="Remove their access"
          variant="ghost"
          loading={remove.isPending}
          onPress={() =>
            Alert.alert('Remove access?', `${link.account?.name ?? who} will no longer see anything in BrainHealth. The weekly email continues unless you change the details above.`, [
              { text: 'Keep', style: 'cancel' },
              { text: 'Remove', style: 'destructive', onPress: () => remove.mutate() },
            ])
          }
        />
      </Card>
    );
  }

  const code = link.invite?.code;
  return (
    <Card className="gap-3">
      <Text variant="heading">Invite them to BrainHealth</Text>
      <Text variant="small">
        They can have their own guardian account on the BrainHealth website, see what you choose to share, and note changes they notice (for example in your sleep). Give them a one-time code.
      </Text>
      {code ? (
        <View className="gap-2 rounded-2xl bg-sunken p-4">
          <Text variant="label">INVITE CODE</Text>
          <Text variant="title" selectable accessibilityLabel={`Invite code ${code.split('').join(' ')}`} style={{ letterSpacing: 4 }}>
            {code}
          </Text>
          <Text variant="small">
            Valid until {formatDate(link.invite!.expiresAt)}. We also emailed it to {link.guardianEmail}. They sign up on the website as a Guardian and enter it.
          </Text>
          <Button
            title="Share the code"
            variant="soft"
            compact
            onPress={() => Share.share({ message: `My BrainHealth guardian invite code is ${code}. Sign up as a Guardian on the BrainHealth website and enter it. It is valid for 7 days.` })}
          />
        </View>
      ) : null}
      {invite.isError ? <ErrorNote message={getErrorMessage(invite.error)} /> : null}
      <Button title={code ? 'Make a new code' : 'Create an invite code'} variant={code ? 'ghost' : 'primary'} loading={invite.isPending} onPress={() => invite.mutate()} />
    </Card>
  );
}

function Observations() {
  const q = useGuardianAccess();
  const items = q.data?.observations ?? [];
  if (!items.length) return null;
  return (
    <Card className="gap-3">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text variant="heading">What your guardian noticed</Text>
        <Badge label="Guardian observations" tone="neutral" />
      </View>
      <Text variant="small">Their view of things they could see. It is kept separate from what you tell us yourself.</Text>
      {items.map((o) => (
        <View key={o.id} className="gap-0.5 border-t border-line pt-3">
          <Text variant="small">
            {o.categoryLabel} · {formatDate(o.observedOn)}
          </Text>
          <Text variant="body">{o.description}</Text>
        </View>
      ))}
    </Card>
  );
}

export default function GuardianScreen() {
  const q = useProfile();
  const [editing, setEditing] = useState(false);
  const current = q.data?.guardianLink;
  return (
    <Screen>
      <View className="gap-6">
        <PageHeader back title="Guardian" subtitle="A trusted person: a weekly email summary, and if you like, their own account." />
        {q.isLoading ? (
          <LoadingState />
        ) : q.isError ? (
          <ErrorNote message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />
        ) : !current || editing ? (
          <GuardianForm current={current} onSaved={() => setEditing(false)} />
        ) : (
          <>
            <Card className="gap-2">
              <Text variant="heading">{current.guardianName || current.guardianEmail}</Text>
              <Text variant="small">
                {[current.relationship, current.guardianEmail].filter(Boolean).join(' · ')}. Receives a weekly email summary.
              </Text>
              <Button title="Edit details" variant="ghost" compact onPress={() => setEditing(true)} />
            </Card>
            <SharingCard />
            <AccountCard />
            <Observations />
          </>
        )}
      </View>
    </Screen>
  );
}
