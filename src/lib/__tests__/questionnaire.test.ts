import { latestPerType, markerPosition, QUESTIONNAIRES, ratingTone } from '../questionnaire';
import type { Interpretation, QuestionnaireResponse } from '@/types';

const r = (p: Partial<Interpretation>) => ({ ratingKind: 'SEVERITY', ratingLevel: 0, screenPositive: false, score: 0, maxScore: 72, ...p }) as Interpretation;

describe('questionnaire results', () => {
  it('offers only OCD and bipolar questionnaires', () => {
    expect(QUESTIONNAIRES.map((q) => q.type)).toEqual(['OCIR', 'MDQ', 'HCL32']);
  });
  it('keeps the newest result per questionnaire (history is newest first)', () => {
    const rows = [{ id: 'new', type: 'OCIR' }, { id: 'm', type: 'MDQ' }, { id: 'old', type: 'OCIR' }] as QuestionnaireResponse[];
    expect(latestPerType(rows).OCIR?.id).toBe('new');
    expect(latestPerType(undefined)).toEqual({});
  });
  it('places the marker inside the scale', () => {
    expect(markerPosition({ score: 18, maxScore: 72 })).toBe(0.25);
    expect(markerPosition({ score: 99, maxScore: 72 })).toBe(1);
  });
  it('colours severity by level, and other results by the cut-off', () => {
    expect(([0, 1, 2] as const).map((ratingLevel) => ratingTone(r({ ratingLevel })))).toEqual(['sage', 'peach', 'rose']);
    expect(ratingTone(r({ ratingKind: 'NONE', ratingLevel: null, screenPositive: true }))).toBe('peach');
  });
});
