import { FIRST_TILES, INTERESTS, liftMore, pickPuzzles, PUZZLE_ROUNDS, suggestionFor, TILE_COUNT } from '../intro';

describe('picture game', () => {
  it('has three rounds, each with three different options including the answer', () => {
    expect(PUZZLE_ROUNDS).toHaveLength(3);
    for (const p of PUZZLE_ROUNDS.flat()) {
      expect(new Set(p.options).size).toBe(3);
      expect(p.options).toContain(p.answer);
    }
  });

  it('picks one picture per round, whatever the random number', () => {
    for (const r of [0, 0.5, 0.999]) {
      const picked = pickPuzzles(() => r);
      expect(picked).toHaveLength(3);
      picked.forEach((p, i) => expect(PUZZLE_ROUNDS[i]).toContain(p));
    }
  });

  it('shows more after a wrong guess, without repeats, until everything is open', () => {
    const once = liftMore(FIRST_TILES);
    expect(once).toHaveLength(FIRST_TILES.length + 3);
    const all = liftMore(once, TILE_COUNT);
    expect([...all].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(liftMore(all)).toHaveLength(TILE_COUNT);
  });
});

describe('suggestionFor', () => {
  it('is silent when nothing was chosen', () => {
    expect(suggestionFor(undefined)).toBeNull();
    expect(suggestionFor([])).toBeNull();
  });

  it('is steady through a day and rotates the next day', () => {
    const ids = ['music', 'reading'] as const;
    const morning = suggestionFor(ids, new Date(2026, 11, 15, 1));
    expect(suggestionFor(ids, new Date(2026, 11, 15, 23))).toBe(morning);
    expect(suggestionFor(ids, new Date(2026, 11, 16, 1))).not.toBe(morning);
    expect(INTERESTS.map((i) => i.suggestion)).toContain(morning);
  });
});
