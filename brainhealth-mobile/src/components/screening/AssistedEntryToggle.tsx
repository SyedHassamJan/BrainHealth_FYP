import { Checkbox } from '@/components/ui/controls';

/**
 * Guardian-assisted entry (report §3.2, §10.1): someone the patient chose
 * (for example their guardian) helps read the questions or tap the answers.
 * The answers stay the patient's own; they are labelled "assisted entry" so a
 * clinician knows, and are never treated as the helper's observations.
 */
export function AssistedEntryToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Checkbox
      checked={value}
      onChange={onChange}
      label="Someone I trust is helping me read or fill this in. The answers are still my own."
    />
  );
}
