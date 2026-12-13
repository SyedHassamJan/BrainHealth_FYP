import { toAnswers } from '@/lib/pathway';
import { describeChange } from '@/lib/questionnaire';
import { toPathway } from '@/types';
import type { PathwayQuestion } from '@/types';

const questions = [
  { id: 'a', text: 'A', kind: 'choice', options: ['Yes', 'No'] },
  { id: 'b', text: 'B', kind: 'text' },
  { id: 'c', text: 'C', kind: 'text' },
] as PathwayQuestion[];

describe('toAnswers with dictation', () => {
  it('marks dictated text as voice, and never marks a choice-only answer as voice', () => {
    expect(
      toAnswers(questions, {
        a: { choice: 'Yes', dictated: true },
        b: { text: ' heard words ', dictated: true },
        c: { text: 'typed' },
      }),
    ).toEqual([
      { questionId: 'a', choice: 'Yes' },
      { questionId: 'b', text: 'heard words', inputMode: 'voice' },
      { questionId: 'c', text: 'typed' },
    ]);
  });
  it('leaves a skipped question out (never "No")', () => {
    expect(toAnswers(questions, { b: { text: '   ', dictated: true } })).toEqual([]);
  });
});

describe('describeChange', () => {
  it('uses neutral words, never better/worse', () => {
    expect(describeChange(null)).toBeNull();
    expect(describeChange(0)).toBe('Same total as last time');
    expect(describeChange(-6)).toBe('6 lower than last time');
    expect(describeChange(3)).toBe('3 higher than last time');
  });
});

describe('toPathway', () => {
  it('accepts the three pathways only', () => {
    expect(toPathway('PSYCHOSIS')).toBe('PSYCHOSIS');
    expect(toPathway('index')).toBeUndefined();
    expect(toPathway(undefined)).toBeUndefined();
  });
});
