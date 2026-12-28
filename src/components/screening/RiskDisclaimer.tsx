import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';

/**
 * Shown everywhere a screening result is displayed, not just once: it is a
 * screening result, never a diagnosis.
 */
export function RiskDisclaimer() {
  return (
    <Card tone="lavender" className="gap-1">
      <Text variant="label">A SCREENING RESULT, NOT A DIAGNOSIS</Text>
      <Text variant="small">
        Questionnaire scores come only from your own questionnaire answers, using each questionnaire&apos;s published scoring. Only a
        qualified professional can diagnose OCD or bipolar disorder.
      </Text>
    </Card>
  );
}
