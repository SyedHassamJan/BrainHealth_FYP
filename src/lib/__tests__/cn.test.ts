import { hasTextColor } from '../cn';

describe('hasTextColor', () => {
  // Two colors on one Text: the stylesheet picks, and once hid every main button's label.
  it.each(['text-canvas', 'flex-1 text-primary-ink', 'text-center text-ink-soft', 'text-ink mt-2'])('sees the color in "%s"', (c) => {
    expect(hasTextColor(c)).toBe(true);
  });
  it.each([undefined, '', 'text-center', 'flex-1 text-[15px]', 'bg-ink'])('ignores "%s"', (c) => {
    expect(hasTextColor(c)).toBe(false);
  });
});
