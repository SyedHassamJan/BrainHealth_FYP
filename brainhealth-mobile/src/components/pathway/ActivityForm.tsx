import { Plus, X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/controls';
import { TextField } from '@/components/ui/TextField';
import { Text } from '@/components/ui/Text';
import { cn } from '@/lib/cn';
import { buildAnswers, missingRequired, type DraftAnswers } from '@/lib/activity';
import { useAppTheme } from '@/theme/ThemeProvider';
import { urduStyle } from '@/components/pathway/Language';
import type { ActivityAnswers, ActivityField, ActivityTranslation } from '@/types';

type FieldText = ActivityTranslation['fields'][string] | undefined;
/** Display text for a field: Urdu when given, else English. Options keep their English value. */
function display(field: ActivityField, t: FieldText) {
  return {
    label: t?.label || field.label,
    help: t?.help || field.help,
    placeholder: t?.placeholder || field.placeholder,
    ends: t?.ends || field.ends,
    optionLabel: (o: string) => {
      const i = field.options?.indexOf(o) ?? -1;
      return (i >= 0 && t?.options?.[i]) || o;
    },
  };
}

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

function FieldInput({ field, value, onChange, t }: { field: ActivityField; value: DraftAnswers[string]; onChange: (v: DraftAnswers[string]) => void; t?: FieldText }) {
  const d = display(field, t);
  switch (field.kind) {
    case 'text':
      return <TextField value={(value as string) ?? ''} onChangeText={onChange} placeholder={d.placeholder} />;
    case 'longtext':
      return <TextField value={(value as string) ?? ''} onChangeText={onChange} placeholder={d.placeholder} multiline />;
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
      return <ScalePicker min={field.min ?? 0} max={field.max ?? 10} ends={d.ends} value={typeof value === 'number' ? value : null} onChange={onChange} />;
    case 'choice':
      return (
        <View className={t ? 'flex-row-reverse flex-wrap gap-2' : 'flex-row flex-wrap gap-2'}>
          {field.options?.map((o) => (
            <Chip key={o} label={d.optionLabel(o)} selected={value === o} onPress={() => onChange(value === o ? '' : o)} />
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
  ur,
  renderHelper,
}: {
  fields: ActivityField[];
  submitting: boolean;
  error?: string;
  onSubmit: (answers: ActivityAnswers) => void;
  /** Urdu display text, when the patient chose Urdu. */
  ur?: ActivityTranslation;
  /** Something to show under a field, given what is written so far. */
  renderHelper?: (key: string, draft: DraftAnswers) => ReactNode;
}) {
  const [draft, setDraft] = useState<DraftAnswers>({});
  const missing = missingRequired(fields, draft);

  return (
    <View className="gap-6">
      {fields.map((f) => {
        const t = ur?.fields[f.key];
        const d = display(f, t);
        return (
          <View key={f.key} className="gap-2.5">
            <View className="gap-0.5">
              <Text variant="bodyStrong" style={t ? urduStyle('bodyStrong') : undefined}>
                {d.label}
                {f.required ? <Text variant="bodyStrong" className="text-primary-strong"> *</Text> : null}
              </Text>
              {d.help ? <Text variant="small" style={t ? urduStyle('small') : undefined}>{d.help}</Text> : null}
            </View>
            <FieldInput field={f} t={t} value={draft[f.key]} onChange={(v) => setDraft((dr) => ({ ...dr, [f.key]: v }))} />
            {renderHelper?.(f.key, draft)}
          </View>
        );
      })}
      {error ? (
        <Text variant="small" className="text-support-ink">
          {error}
        </Text>
      ) : null}
      {missing.length ? (
        <Text variant="small">
          {ur ? 'ابھی درکار: ' : 'Still needed: '}
          {missing.map((label) => display(fields.find((x) => x.label === label) ?? { key: '', label, kind: 'text' }, ur?.fields[fields.find((x) => x.label === label)?.key ?? '']).label).join(', ')}
        </Text>
      ) : null}
      <Button title={ur ? 'محفوظ کریں' : 'Save'} loading={submitting} disabled={missing.length > 0} onPress={() => onSubmit(buildAnswers(fields, draft))} />
    </View>
  );
}

/** A saved entry, read-only, in the activity's field order. */
export function EntryView({ fields, answers, ur }: { fields: ActivityField[]; answers: ActivityAnswers; ur?: ActivityTranslation }) {
  return (
    <View className="gap-3">
      {fields
        .filter((f) => answers[f.key] !== undefined)
        .map((f) => {
          const v = answers[f.key];
          const d = display(f, ur?.fields[f.key]);
          return (
            <View key={f.key} className="gap-0.5">
              <Text variant="label">{ur?.fields[f.key] ? d.label : f.label.toUpperCase()}</Text>
              {Array.isArray(v) ? (
                v.map((item, i) => (
                  <Text key={i} variant="body">
                    • {item}
                  </Text>
                ))
              ) : (
                <Text variant="body">{f.kind === 'scale' ? `${v} / ${f.max ?? 10}` : f.kind === 'choice' ? d.optionLabel(String(v)) : String(v)}</Text>
              )}
            </View>
          );
        })}
    </View>
  );
}
