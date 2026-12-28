import { feelingChange } from '../activity';

describe('feelingChange', () => {
  it('needs both ratings', () => {
    expect(feelingChange({ intensityBefore: 8 })).toBeNull();
    expect(feelingChange({ activity: 'walk' })).toBeNull();
  });
  it('names the change without judging a rise', () => {
    expect(feelingChange({ intensityBefore: 8, intensityAfter: 4 })).toContain('from 8 to 4');
    expect(feelingChange({ intensityBefore: 5, intensityAfter: 5 })).toContain('stayed at 5');
    expect(feelingChange({ intensityBefore: 0, intensityAfter: 3 })).toContain('from 0 to 3');
  });
});
