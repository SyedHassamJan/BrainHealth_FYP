import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ScalePicker } from '@/components/pathway/ActivityForm';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { EmptyState, ErrorNote, LoadingState, SupportBanner } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { useMyErpPlans, useRecordErpPractice } from '@/hooks/pathway';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import type { ErpPlan } from '@/types';

function PracticeForm({ plan, stepIndex, onDone }: { plan: ErpPlan; stepIndex: number; onDone: () => void }) {
  const record = useRecordErpPractice(plan.id);
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [note, setNote] = useState('');

  if (record.isSuccess && record.data.crisisSupport) return <SupportBanner title="Thank you for telling us" message={record.data.crisisSupport} />;
  if (record.isSuccess) {
    return (
      <View className="gap-2">
        <Text variant="body">Saved. Well done for practising.</Text>
        <Button title="Close" variant="ghost" compact onPress={onDone} />
      </View>
    );
  }
  return (
    <View className="gap-4 rounded-2xl bg-sunken p-4">
      <Text variant="bodyStrong">Distress before</Text>
      <ScalePicker min={0} max={10} value={before} onChange={setBefore} ends={['None', 'Extreme']} />
      <Text variant="bodyStrong">Distress at the end</Text>
      <ScalePicker min={0} max={10} value={after} onChange={setAfter} ends={['None', 'Extreme']} />
      <TextField value={note} onChangeText={setNote} placeholder="How did it go? (optional)" multiline />
      {record.isError ? <ErrorNote message={getErrorMessage(record.error)} /> : null}
      <Button
        title="Save practice"
        compact
        loading={record.isPending}
        disabled={before === null || after === null}
        onPress={() => record.mutate({ stepIndex, distressBefore: before!, distressAfter: after!, note: note.trim() || undefined })}
      />
    </View>
  );
}

function PlanCard({ plan }: { plan: ErpPlan }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Card className="gap-4">
      <View className="gap-1">
        <Text variant="heading">{plan.title}</Text>
        <Text variant="small">
          Written by {plan.therapist.name} · updated {formatDate(plan.updatedAt)}
        </Text>
      </View>
      {plan.instructions ? <Text variant="body">{plan.instructions}</Text> : null}
      {plan.steps.map((step, i) => {
        const practised = plan.progress.filter((p) => p.stepIndex === i);
        const latest = practised[0];
        return (
          <View key={i} className="gap-2 border-t border-line pt-3">
            <View className="flex-row items-start gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-primary-soft">
                <Text variant="small" className="text-primary-strong">
                  {i + 1}
                </Text>
              </View>
              <View className="flex-1 gap-1">
                <Text variant="body">{step.description}</Text>
                <View className="flex-row flex-wrap gap-2">
                  <Badge label={`Expected distress ${step.expectedDistress}/10`} tone="neutral" />
                  {practised.length ? <Badge label={`Practised ${practised.length}×`} tone="sage" /> : null}
                </View>
                {latest ? (
                  <Text variant="small">
                    Last time: {latest.distressBefore} → {latest.distressAfter} ({formatDate(latest.createdAt)})
                  </Text>
                ) : null}
              </View>
            </View>
            {open === i ? <PracticeForm plan={plan} stepIndex={i} onDone={() => setOpen(null)} /> : <Button title="I practised this step" variant="soft" compact onPress={() => setOpen(i)} />}
          </View>
        );
      })}
    </Card>
  );
}

/**
 * Exposure and response prevention (ERP) plans. Only the patient's therapist
 * writes them: the app never suggests exposure tasks.
 */
export default function ErpScreen() {
  const router = useRouter();
  const q = useMyErpPlans();

  return (
    <Screen refreshing={q.isRefetching} onRefresh={() => q.refetch()}>
      <PageHeader back title="My ERP plan" subtitle="Exposure and response prevention, planned with your therapist." />
      <Card tone="lavender" className="gap-1">
        <Text variant="label">PLANNED BY YOUR THERAPIST</Text>
        <Text variant="small">
          ERP works best when a qualified therapist plans and guides it. BrainHealth never creates exposure tasks; it only shows the steps your therapist wrote and lets you record your practice. Go at the pace you agreed, and stop if it feels unsafe.
        </Text>
      </Card>
      {q.isPending ? <LoadingState /> : null}
      {q.isError ? <ErrorNote message={getErrorMessage(q.error)} onRetry={() => q.refetch()} /> : null}
      {q.data?.length === 0 ? (
        <>
          <EmptyState
            icon={ShieldCheck}
            title="No plan yet"
            message="When you share your records with a therapist, or have a confirmed session, they can write an ERP plan for you here."
          />
          <Button title="Find a therapist" variant="soft" onPress={() => router.push({ pathname: '/care', params: { tab: 'therapists' } })} />
        </>
      ) : null}
      {q.data?.map((p) => <PlanCard key={p.id} plan={p} />)}
    </Screen>
  );
}
