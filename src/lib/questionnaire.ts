import type { QuestionnaireType } from '@/types';

/**
 * Screening aids with a yes/no published cut-off. They are not part of the
 * fused risk indicator; their result is "assessment suggested" or not.
 */
const SCREEN_ONLY: QuestionnaireType[] = ['MDQ', 'PQ16', 'HCL32'];
export const isScreenOnly = (type: QuestionnaireType) => SCREEN_ONLY.includes(type);

/** The score in words that fit the instrument (counts, not "points", for the screening aids). */
export function scoreText(type: QuestionnaireType, score: number): string {
  if (type === 'MDQ') return `${score} of 13 experiences`;
  if (type === 'PQ16') return `${score} of 16 statements true`;
  if (type === 'HCL32') return `${score} of 32 answered yes`;
  return `Score ${score}`;
}

/** Plain words for a change in a questionnaire total; never "better" or "worse". */
export function describeChange(change: number | null): string | null {
  if (change === null) return null;
  if (change === 0) return 'Same total as last time';
  return `${Math.abs(change)} ${change < 0 ? 'lower' : 'higher'} than last time`;
}
