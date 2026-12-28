import { useLocalSearchParams } from 'expo-router';
import { CircleCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/controls';
import { ErrorNote, IconBubble, LoadingState, SupportBanner } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/motion';
import { Stars } from '@/components/ui/pickers';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { ActivityForm, EntryView } from '@/components/pathway/ActivityForm';
import { ThinkingPatternHelper } from '@/components/pathway/ThinkingPatternHelper';
import { LanguageToggle, urduStyle, useContentLanguage } from '@/components/pathway/Language';
import { useCompleteExercise, useExercise, useMyCompletions } from '@/hooks/care';
import { useActivityEntries, useAddActivityEntry } from '@/hooks/pathway';
import type { CbtExercise } from '@/types';
import { feelingChange } from '@/lib/activity';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';

/** A structured, repeatable activity (pathway CBT): the form, then the person's past entries. */
function StructuredActivity({ exercise: e }: { exercise: CbtExercise }) {
  const entries = useActivityEntries(e.id);
  const add = useAddActivityEntry(e.id);
  const [formKey, setFormKey] = useState(0);
  const fields = e.fields ?? [];
  const ur = useContentLanguage() === 'ur' ? (e.translations?.ur ?? undefined) : undefined;
  const us = (v: 'body' | 'small') => (ur ? urduStyle(v) : undefined);

  return (
    <Screen>
      <View className="gap-6">
        <PageHeader back title={ur?.title || e.title} />
        {e.translations?.ur ? <LanguageToggle /> : null}
        <View className="flex-row flex-wrap gap-2">
          <Badge label={e.category} tone="primary" />
          {e.duration ? <Badge label={`${e.duration} min`} tone="neutral" /> : null}
          {e.reviewStatus === 'DRAFT' ? <Badge label="Draft: awaiting clinician review" tone="neutral" /> : null}
        </View>
        <Text variant="body" className="text-ink-soft" style={us('body')}>{ur?.description || e.description}</Text>
        {e.steps.length ? (
          <View className="gap-1.5">
            {(ur?.steps ?? e.steps).map((s, i) => (
              <Text key={i} variant="small" style={us('small')}>
                {i + 1}. {s}
              </Text>
            ))}
          </View>
        ) : null}
        {e.safetyNote ? (
          <Card tone="lavender" className="gap-1">
            <Text variant="label">{ur ? 'براہِ کرم نوٹ کریں' : 'PLEASE NOTE'}</Text>
            <Text variant="small" style={us('small')}>{ur?.safetyNote || e.safetyNote}</Text>
          </Card>
        ) : null}

        {add.isSuccess && add.data.crisisSupport ? (
          <View className="gap-3">
            <SupportBanner title="Thank you for telling us" message={add.data.crisisSupport} />
            <Button title="Fill it in again" variant="ghost" compact onPress={() => { add.reset(); setFormKey((k) => k + 1); }} />
          </View>
        ) : add.isSuccess ? (
          <Card tone="primary" className="flex-row items-center gap-3">
            <IconBubble icon={CircleCheck} tone="sage" size={40} />
            <View className="flex-1 gap-2">
              <Text variant="body">{feelingChange(add.data.answers) ?? 'Saved. You can see it below.'}</Text>
              {entries.data && entries.data.length > 1 ? <Text variant="small">You have practised this {entries.data.length} times.</Text> : null}
              <Button title="Fill it in again" variant="soft" compact onPress={() => { add.reset(); setFormKey((k) => k + 1); }} />
            </View>
          </Card>
        ) : (
          <Card className="gap-4">
            <ActivityForm
              key={formKey}
              fields={fields}
              ur={ur}
              submitting={add.isPending}
              error={add.isError ? getErrorMessage(add.error, "We couldn't save this. Your answers are still here, please try again.") : undefined}
              onSubmit={(answers) => add.mutate(answers)}
              renderHelper={(key, draft) =>
                e.slug === 'gen-thought-record' && key === 'thought' ? (
                  <ThinkingPatternHelper thought={(draft.thought as string) ?? ''} situation={draft.situation as string | undefined} />
                ) : null
              }
            />
          </Card>
        )}

        {e.source ? (
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(e.source!.url).catch(() => {})}>
            <Text variant="small">
              Same technique as: <Text variant="small" className="text-primary-strong">{e.source.title}</Text>
            </Text>
          </Pressable>
        ) : null}

        <View className="gap-3">
          <Text variant="heading">Your earlier entries</Text>
          {entries.isPending ? <LoadingState /> : null}
          {entries.isError ? <ErrorNote message={getErrorMessage(entries.error)} onRetry={() => entries.refetch()} /> : null}
          {entries.data?.length === 0 ? <Text variant="small">Nothing yet. Your entries will appear here.</Text> : null}
          {entries.data?.map((en) => (
            <Card key={en.id} className="gap-3">
              <Text variant="label">{formatDate(en.createdAt, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</Text>
              <EntryView fields={fields} answers={en.answers} ur={ur} />
            </Card>
          ))}
        </View>
      </View>
    </Screen>
  );
}

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useExercise(id);
  const completions = useMyCompletions();
  const complete = useCompleteExercise(id);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');

  if (q.isLoading) return <Screen><PageHeader back title="Exercise" /><LoadingState /></Screen>;
  if (q.isError || !q.data) {
    return (
      <Screen>
        <PageHeader back title="Exercise" />
        <ErrorNote message={getErrorMessage(q.error, "We couldn't load this exercise.")} onRetry={() => q.refetch()} />
      </Screen>
    );
  }
  const e = q.data;
  if (e.fields?.length) return <StructuredActivity exercise={e} />;
  return <SimpleExercise exercise={e} completions={completions} complete={complete} rating={rating} setRating={setRating} feedback={feedback} setFeedback={setFeedback} />;
}

function SimpleExercise({
  exercise: e,
  completions,
  complete,
  rating,
  setRating,
  feedback,
  setFeedback,
}: {
  exercise: CbtExercise;
  completions: ReturnType<typeof useMyCompletions>;
  complete: ReturnType<typeof useCompleteExercise>;
  rating: number;
  setRating: (n: number) => void;
  feedback: string;
  setFeedback: (s: string) => void;
}) {
  const doneAt = completions.data?.find((c) => c.exerciseId === e.id)?.completedAt ?? (complete.isSuccess ? new Date().toISOString() : null);

  return (
    <Screen>
      <View className="gap-6">
        <PageHeader back title={e.title} />
        <View className="flex-row flex-wrap gap-2">
          <Badge label={e.category} tone="primary" />
          {e.duration ? <Badge label={`${e.duration} min`} tone="neutral" /> : null}
          <Badge label={e.difficulty} tone="neutral" />
        </View>

        <Text variant="body" className="text-ink-soft">{e.description}</Text>

        <View className="gap-3">
          {e.steps.map((s, i) => (
            <Reveal key={i} index={i}>
              <Card className="flex-row items-start gap-4">
                <View className="h-8 w-8 items-center justify-center rounded-full bg-primary-soft">
                  <Text variant="small" className="text-primary-strong">{i + 1}</Text>
                </View>
                <Text variant="body" className="flex-1">{s}</Text>
              </Card>
            </Reveal>
          ))}
        </View>

        {doneAt ? (
          <Card tone="primary" className="flex-row items-center gap-3">
            <IconBubble icon={CircleCheck} tone="sage" size={40} />
            <Text variant="body" className="flex-1">You did this on {formatDate(doneAt)}. Well done.</Text>
          </Card>
        ) : (
          <Card className="gap-4">
            <Text variant="heading">How did it go?</Text>
            <Stars value={rating} onChange={setRating} size={30} />
            <TextField placeholder="Any thoughts? (optional)" multiline value={feedback} onChangeText={setFeedback} />
            {complete.isError ? <Text variant="small" className="text-support-ink">{getErrorMessage(complete.error)}</Text> : null}
            <Button
              title="I've done this"
              loading={complete.isPending}
              onPress={() => complete.mutate({ rating: rating || undefined, feedback: feedback.trim() || undefined })}
            />
          </Card>
        )}
      </View>
    </Screen>
  );
}
