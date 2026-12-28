/**
 * Content and rules for the welcome introduction (shown signed out, before
 * sign-up) and the small Home suggestion that uses its answers.
 *
 * Rules the wording follows: every question is optional, nothing is scored or
 * timed, and nothing here screens for or suggests a condition. DRAFT until a
 * clinician has read it (Clinician_Review_Pack.md).
 */

export const AGE_RANGES = ['Under 18', '18 to 24', '25 to 34', '35 to 49', '50 or over'] as const;
export type AgeRange = (typeof AGE_RANGES)[number];

/**
 * `suggestion` must stay small, free and optional. Deliberately left out: food,
 * spending, exercise amounts and religious practice, which can be hard for
 * people with eating difficulties, elevated mood or scrupulosity.
 */
export const INTERESTS = [
  { id: 'music', label: 'Music', suggestion: 'Maybe play one song you love today.' },
  { id: 'reading', label: 'Reading', suggestion: 'Maybe read a page or two of something you like.' },
  { id: 'drawing', label: 'Drawing', suggestion: 'Maybe doodle for a few minutes. It does not have to look like anything.' },
  { id: 'nature', label: 'Nature', suggestion: 'Maybe look out of a window, or step outside, and notice one thing you like.' },
  { id: 'movement', label: 'Gentle movement', suggestion: 'Maybe have a slow stretch, only as far as feels comfortable.' },
  { id: 'making', label: 'Making things', suggestion: 'Maybe spend a few minutes on something you are making.' },
  { id: 'games', label: 'Games', suggestion: 'Maybe enjoy a short game you already know well.' },
  { id: 'people', label: 'Family and friends', suggestion: 'Maybe send a hello to someone you feel at ease with.' },
  { id: 'animals', label: 'Animals', suggestion: 'Maybe spend a moment with an animal, or look at a picture of one.' },
  { id: 'films', label: 'Films and shows', suggestion: 'Maybe watch a scene from an old favourite.' },
  { id: 'plants', label: 'Plants', suggestion: 'Maybe water a plant, or look closely at a leaf.' },
  { id: 'photos', label: 'Photography', suggestion: 'Maybe take one photo of something ordinary that you like.' },
] as const;
export type InterestId = (typeof INTERESTS)[number]['id'];

/** One suggestion a day, rotating through what the person chose. Null when they chose nothing. */
export function suggestionFor(ids: readonly InterestId[] | undefined, now = new Date()): string | null {
  const chosen = INTERESTS.filter((i) => ids?.includes(i.id));
  if (!chosen.length) return null;
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  return chosen[day % chosen.length]!.suggestion;
}

export type PictureId = 'cat' | 'turtle' | 'mountain' | 'tree' | 'teacup' | 'umbrella';

export interface Puzzle {
  picture: PictureId;
  clue: string;
  options: string[];
  answer: string;
}

/**
 * Three rounds, three kinds of picture: an animal, a place in nature, an
 * everyday object. Pictures are plain and familiar on purpose. No ambiguous
 * shapes (they invite worry about a "right" reading), no staring eyes, nothing
 * sharp or frightening. Each clue is enough to answer without seeing the picture.
 */
export const PUZZLE_ROUNDS: Puzzle[][] = [
  [
    { picture: 'cat', clue: 'It purrs when it is happy.', options: ['A rabbit', 'A cat', 'A bird'], answer: 'A cat' },
    { picture: 'turtle', clue: 'It carries its home on its back.', options: ['A turtle', 'A fish', 'A horse'], answer: 'A turtle' },
  ],
  [
    { picture: 'mountain', clue: 'It is very tall, with snow at the top.', options: ['A beach', 'A garden', 'A mountain'], answer: 'A mountain' },
    { picture: 'tree', clue: 'It has leaves and gives shade.', options: ['A river', 'A tree', 'A cloud'], answer: 'A tree' },
  ],
  [
    { picture: 'teacup', clue: 'You hold it to enjoy a warm drink.', options: ['A teacup', 'A lamp', 'A book'], answer: 'A teacup' },
    { picture: 'umbrella', clue: 'It keeps you dry in the rain.', options: ['A clock', 'A chair', 'An umbrella'], answer: 'An umbrella' },
  ],
];

/** One picture from each kind, so someone who sees the introduction again may get new ones. */
export const pickPuzzles = (random: () => number = Math.random): Puzzle[] =>
  PUZZLE_ROUNDS.map((round) => round[Math.floor(random() * round.length)]!);

export const TILE_COUNT = 9;
/** Tiles already lifted when a round starts, so there is something to see straight away. */
export const FIRST_TILES: readonly number[] = [1, 3];
/** Order in which extra tiles lift after a guess that was not it: the middle first. */
const HELP_ORDER = [4, 7, 5, 1, 3, 0, 2, 6, 8];

/** A wrong guess is never a penalty: it shows three more tiles. */
export function liftMore(open: readonly number[], count = 3): number[] {
  return [...open, ...HELP_ORDER.filter((t) => !open.includes(t)).slice(0, count)];
}
