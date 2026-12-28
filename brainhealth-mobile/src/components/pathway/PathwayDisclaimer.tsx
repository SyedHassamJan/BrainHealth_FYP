import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';

/** Shown on every pathway screen: support and screening, never a diagnosis. */
export function PathwayDisclaimer({ draft = true }: { draft?: boolean }) {
  return (
    <Card tone="lavender" className="gap-1">
      <Text variant="label">SUPPORT, NOT A DIAGNOSIS</Text>
      <Text variant="small">
        BrainHealth can help you organize what you are going through and find professional help. It cannot diagnose any condition or replace a doctor or therapist.
        {draft ? ' These questions and activities are still being reviewed by clinicians.' : ''}
      </Text>
    </Card>
  );
}
