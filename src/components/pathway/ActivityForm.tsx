import { Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/controls';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { cn } from '@/lib/cn';
import { buildAnswers, missingRequired, type DraftAnswers } from '@/lib/activity';
import { useAppTheme } from '@/theme/ThemeProvider';
import type { ActivityAnswers, ActivityField } from '@/types';

/** min..max as a row of small round buttons (e.g. distress 0-10). */
export function ScalePicker({ min, max, value, onChange, ends }: { min: number; max: number; value: number | null; onChange: (n: number) => void; ends?: [string, string] }) {
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <View className="gap-2">
      <View className="flex-row flex-wrap gap-1.5">
        {values.map((n) => (
          <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${n}`} accessibilityState={{ selected: n === value }} hitSlop={4} onPress={() => onChange(n)}>
            <View className={cn('h-9 w-9 items-center justify-center rounded-full border', n === value ? 'border-primary bg-primary' : 'border-line bg-surface')}>
              <Text variant="small" className={n === value ? 'text-primary-ink' : 'text-ink-soft'}>
                {n}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
      {ends ? (
        <View className="flex-row justify-between">
          <Text variant="small">{ends[0]}</Text>
          <Text variant="small">{ends[1]}</Text>
        </View>
      ) : null}
    </View>
  );
}

function ListInput({ value, onChange, maxItems = 5 }: { value: string[]; onChange: (v: string[]) => void; maxItems?: number }) {
  const { colors } = useAppTheme();
  const items = value.length ? value : [''];
  return (
    <View className="gap-2">
      {items.map((item, i) => (
        <View key={i} className="flex-row items-center gap-2">
          <View className="flex-1">
            <TextField value={item} onChangeText={(t) => onChange(items.map((x, j) => (j === i ? t : x)))} placeholder={`Item ${i + 1}`} />
          </View>
          {items.length > 1 ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove item ${i + 1}`} hitSlop={8} onPress={() => onChange(items.filter((_, j) => j !== i))}>
              <X size={18} color={colors.inkSoft} />
            </Pressable>
          ) : null}
        </View>
      ))}
      {items.length < maxItems ? (
        <Button title="Add another" variant="ghost" compact icon={<Plus size={16} color={colors.sage} />} onPress={() => onChange([...items, ''])} />
      ) : null}
    </View>
  );
}

function FieldInput({ field, value, onChange }: { field: ActivityField; value: DraftAnswers[string]; onChange: (v: DraftAnswers[string]) => void }) {
  switch (field.kind) {
    case 'text':
      return <TextField value={(value as string) ?? ''} onChangeText={onChange} placeholder={field.placeholder} />;
    case 'longtext':
      return <TextField value={(value as string) ?? ''} onChangeText={onChange} placeholder={field.placeholder} multiline />;
    case 'number':
      return (
        <TextField
          value={(value as string) ?? ''}
          onChangeText={(t) => onChange(t.replace(/[^0-9.]/g, ''))}
          keyboardType="decimal-pad"
          placeholder={field.placeholder ?? `${field.min ?? 0}–${field.max ?? ''}`}
        />
      );
    case 'scale':
      return <ScalePicker min={field.min ?? 0} max={field.max ?? 10} ends={field.ends} value={typeof value === 'number' ? value : null} onChange={onChange} />;
    case 'choice':
      return (
        <View className="flex-row flex-wrap gap-2">
          {field.options?.map((o) => (
            <Chip key={o} label={o} selected={value === o} onPress={() => onChange(value === o ? '' : o)} />
          ))}
        </View>
      );
    case 'list':
      return <ListInput value={(value as string[]) ?? []} onChange={onChange} maxItems={field.maxItems} />;
  }
}

/**
 * Renders any structured activity from its field definitions. Required fields
 * are marked; everything else can be left empty.
 */
export function ActivityForm({
  fields,
  submitting,
  error,
  onSubmit,
}: {
  fields: ActivityField[];
  submitting: boolean;
  error?: string;
  onSubmit: (answers: ActivityAnswers) => void;
}) {
  const [draft, setDraft] = useState<DraftAnswers>({});
  const missing = missingRequired(fields, draft);

  return (
    <View className="gap-6">
      {fields.map((f) => (
        <View key={f.key} className="gap-2.5">
          <View className="gap-0.5">
            <Text variant="bodyStrong">
              {f.label}
              {f.required ? <Text variant="bodyStrong" className="text-primary-strong"> *</Text> : null}
            </Text>
            {f.help ? <Text variant="small">{f.help}</Text> : null}
          </View>
          <FieldInput field={f} value={draft[f.key]} onChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))} />
        </View>
      ))}
      {error ? (
        <Text variant="small" className="text-support-ink">
          {error}
        </Text>
      ) : null}
      {missing.length ? <Text variant="small">Still needed: {missing.join(', ')}</Text> : null}
      <Button title="Save" loading={submitting} disabled={missing.length > 0} onPress={() => onSubmit(buildAnswers(fields, draft))} />
    </View>
  );
}

/** A saved entry, read-only, in the activity's field order. */
export function EntryView({ fields, answers }: { fields: ActivityField[]; answers: ActivityAnswers }) {
  return (
    <View className="gap-3">
      {fields
        .filter((f) => answers[f.key] !== undefined)
        .map((f) => {
          const v = answers[f.key];
          return (
            <View key={f.key} className="gap-0.5">
              <Text variant="label">{f.label.toUpperCase()}</Text>
              {Array.isArray(v) ? (
                v.map((item, i) => (
                  <Text key={i} variant="body">
                    • {item}
                  </Text>
                ))
              ) : (
                <Text variant="body">{f.kind === 'scale' ? `${v} / ${f.max ?? 10}` : String(v)}</Text>
              )}
            </View>
          );
        })}
    </View>
  );
}
