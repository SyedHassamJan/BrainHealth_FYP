import type { ActivityAnswers, ActivityField } from '@/types';

/** What the form holds while typing: number fields stay strings until saved. */
export type DraftAnswers = Record<string, string | number | string[] | undefined>;

function isEmpty(v: DraftAnswers[string]): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return !v.trim();
  if (Array.isArray(v)) return !v.some((x) => x.trim());
  return false;
}

/** Labels of required fields that are still empty (or a number field that isn't a number). */
export function missingRequired(fields: ActivityField[], draft: DraftAnswers): string[] {
  return fields
    .filter((f) => {
      const v = draft[f.key];
      if (f.kind === 'number' && !isEmpty(v) && !Number.isFinite(Number(v))) return true;
      return !!f.required && isEmpty(v);
    })
    .map((f) => f.label);
}

/** The answers to send: trimmed, empty optional fields left out, numbers parsed. The server validates again. */
export function buildAnswers(fields: ActivityField[], draft: DraftAnswers): ActivityAnswers {
  const out: ActivityAnswers = {};
  for (const f of fields) {
    const v = draft[f.key];
    if (isEmpty(v)) continue;
    if (f.kind === 'number') out[f.key] = Number(v);
    else if (f.kind === 'list') out[f.key] = (v as string[]).map((x) => x.trim()).filter(Boolean);
    else if (typeof v === 'string') out[f.key] = v.trim();
    else out[f.key] = v as number;
  }
  return out;
}

/** After a Thought Record or similar: what changed between the two ratings, said plainly. Null when not both were given. */
export function feelingChange(answers: ActivityAnswers): string | null {
  const pair = ['intensity', 'worry', 'tension', 'distress', 'stress'].map((k) => [answers[`${k}Before`], answers[`${k}After`]]).find(([a, b]) => typeof a === 'number' && typeof b === 'number');
  if (!pair) return null;
  const [before, after] = pair as [number, number];
  if (after < before) return `Saved. The feeling went from ${before} to ${after}.`;
  if (after === before) return `Saved. The feeling stayed at ${before}. That is okay, it often takes practice.`;
  return `Saved. The feeling went from ${before} to ${after}. That can happen when you look closely at a thought. Be kind to yourself.`;
}
