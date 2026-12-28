import type { NextStepCode, PathwayAnswer, PathwayQuestion } from '@/types';

/** Short, calm labels for the suggested next step (never a result or a diagnosis). */
export const NEXT_STEP_LABEL: Record<NextStepCode, string> = {
  urgent_support: 'Reach out for support now',
  prompt_assessment: 'Talk to a professional soon',
  routine_assessment: 'A professional may help',
  information: 'Self-help and information',
};

/** `dictated`: the text came from speech-to-text and was then checked (and maybe edited) by the patient. */
export type DraftAnswer = { choice?: string; text?: string; dictated?: boolean };

/** Answers to send: only questions with a choice or some text. A skipped question is simply absent. */
export function toAnswers(questions: PathwayQuestion[], draft: Record<string, DraftAnswer>): PathwayAnswer[] {
  const out: PathwayAnswer[] = [];
  for (const q of questions) {
    const d = draft[q.id];
    const choice = d?.choice?.trim();
    const text = d?.text?.trim();
    const voice = !!text && d?.dictated === true;
    if (choice || text) out.push({ questionId: q.id, ...(choice && { choice }), ...(text && { text }), ...(voice && { inputMode: 'voice' as const }) });
  }
  return out;
}
