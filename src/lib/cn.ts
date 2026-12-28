/** Join class names, skipping falsy values. (Avoid passing conflicting utilities: order does not decide the winner.) */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** True when the classes already set one of our text colors (so a default color must be left out). */
export function hasTextColor(className?: string): boolean {
  return /(^|\s)text-(canvas|surface|ink|primary|lavender|peach|rose|sage|support)(-[a-z]+)?(?=\s|$)/.test(className ?? '');
}
