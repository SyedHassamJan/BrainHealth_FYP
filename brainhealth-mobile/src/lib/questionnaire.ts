import type { Interpretation, QuestionnaireResponse, QuestionnaireType } from '@/types';

/** The questionnaires the app offers: OCD and bipolar only (must match the API's common/scope.ts). */
export const QUESTIONNAIRES: { type: QuestionnaireType; name: string; concern: 'OCD' | 'BIPOLAR'; measures: string; length: string }[] = [
  { type: 'OCIR', name: 'OCI-R', concern: 'OCD', measures: 'OCD symptoms over the past month', length: '18 questions' },
  { type: 'MDQ', name: 'MDQ', concern: 'BIPOLAR', measures: 'Past periods of very high or irritable mood', length: '17 questions' },
  { type: 'HCL32', name: 'HCL-32', concern: 'BIPOLAR', measures: 'Signs of past "high" periods', length: '32 questions' },
];

export const RATING_HEADING: Record<Interpretation['ratingKind'], string> = {
  SEVERITY: 'Severity',
  IMPACT: 'Problem it caused',
  NONE: 'Result',
};

/** Calm colours only; the rating word is always shown too. */
export function ratingTone(r: Interpretation): 'sage' | 'lavender' | 'peach' | 'rose' {
  if (r.ratingKind === 'SEVERITY') return r.ratingLevel === 0 ? 'sage' : r.ratingLevel === 1 ? 'peach' : 'rose';
  return r.screenPositive ? 'peach' : 'lavender';
}

/** Where the score sits along the scale, 0 to 1. */
export const markerPosition = (r: Pick<Interpretation, 'score' | 'maxScore'>) => Math.min(1, Math.max(0, r.score / r.maxScore));

/** The newest result of each questionnaire. `history` is newest first, as the API returns it. */
export function latestPerType(history: QuestionnaireResponse[] = []): Partial<Record<QuestionnaireType, QuestionnaireResponse>> {
  const out: Partial<Record<QuestionnaireType, QuestionnaireResponse>> = {};
  for (const r of history) out[r.type] ??= r;
  return out;
}

/** Plain words for a change in a questionnaire total; never "better" or "worse". */
export function describeChange(change: number | null): string | null {
  if (change === null) return null;
  if (change === 0) return 'Same total as last time';
  return `${Math.abs(change)} ${change < 0 ? 'lower' : 'higher'} than last time`;
}
