import { buildAnswers, missingRequired } from '@/lib/activity';
import { toAnswers } from '@/lib/pathway';
import type { ActivityField, PathwayQuestion } from '@/types';

const fields: ActivityField[] = [
  { key: 'trigger', label: 'Trigger', kind: 'text', required: true },
  { key: 'distress', label: 'Distress', kind: 'scale', min: 0, max: 10, required: true },
  { key: 'sleep', label: 'Sleep', kind: 'number', min: 0, max: 24 },
  { key: 'goals', label: 'Goals', kind: 'list', maxItems: 3 },
];

describe('activity form helpers', () => {
  it('lists required fields that are still empty (0 on a scale counts as answered)', () => {
    expect(missingRequired(fields, {})).toEqual(['Trigger', 'Distress']);
    expect(missingRequired(fields, { trigger: '  ', distress: 0 })).toEqual(['Trigger']);
    expect(missingRequired(fields, { trigger: 'exam', distress: 0 })).toEqual([]);
  });
  it('flags a number field that is not a number', () => {
    expect(missingRequired(fields, { trigger: 'x', distress: 1, sleep: '7..5' })).toEqual(['Sleep']);
  });
  it('builds trimmed answers, parses numbers and leaves out empty optional fields', () => {
    expect(buildAnswers(fields, { trigger: ' exam ', distress: 0, sleep: '6.5', goals: [' walk ', ''] })).toEqual({
      trigger: 'exam',
      distress: 0,
      sleep: 6.5,
      goals: ['walk'],
    });
    expect(buildAnswers(fields, { trigger: 'x', distress: 2, sleep: '', goals: [''] })).toEqual({ trigger: 'x', distress: 2 });
  });
});

describe('guided question answers', () => {
  const questions: PathwayQuestion[] = [
    { id: 'a', text: 'A?', kind: 'choice', options: ['Yes', 'No'] },
    { id: 'b', text: 'B?', kind: 'text' },
    { id: 'c', text: 'C?', kind: 'choice', options: ['Yes', 'No'] },
  ];
  it('sends only answered questions, in question order; a skipped question is absent, never "No"', () => {
    expect(toAnswers(questions, { c: { choice: 'No' }, b: { text: '  ' }, a: { choice: 'Yes', text: ' often ' } })).toEqual([
      { questionId: 'a', choice: 'Yes', text: 'often' },
      { questionId: 'c', choice: 'No' },
    ]);
  });
});
