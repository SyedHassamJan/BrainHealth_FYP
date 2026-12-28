import { Text as RNText, type TextProps } from 'react-native';

import { cn, hasTextColor } from '@/lib/cn';
import { fonts } from '@/theme/tokens';

export type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'label';

/**
 * Typography, the same pair as the website: heavy, tight Epilogue for titles and
 * DM Sans for everything else. Body text keeps a generous line-height.
 * Each variant carries its own color class because text color is not
 * inherited from a parent View in React Native. A color passed in `className`
 * replaces it: with both present, stylesheet order (not class order) would win.
 */
const variants: Record<TextVariant, { className: string; color: string; fontFamily: string; letterSpacing?: number }> = {
  display: { className: 'text-[38px] leading-[43px]', color: 'text-ink', fontFamily: fonts.display, letterSpacing: -1.6 },
  title: { className: 'text-[28px] leading-[34px]', color: 'text-ink', fontFamily: fonts.display, letterSpacing: -1 },
  heading: { className: 'text-[19px] leading-[26px]', color: 'text-ink', fontFamily: fonts.heading, letterSpacing: -0.4 },
  body: { className: 'text-[16px] leading-[25px]', color: 'text-ink', fontFamily: fonts.body },
  bodyStrong: { className: 'text-[16px] leading-[25px]', color: 'text-ink', fontFamily: fonts.bodySemibold },
  small: { className: 'text-[14px] leading-[21px]', color: 'text-ink-soft', fontFamily: fonts.body },
  label: { className: 'text-[13px] leading-[18px] tracking-wide', color: 'text-ink-soft', fontFamily: fonts.bodySemibold },
};

interface Props extends TextProps {
  variant?: TextVariant;
  className?: string;
}

export function Text({ variant = 'body', className, style, ...rest }: Props) {
  const v = variants[variant];
  return <RNText className={cn(v.className, !hasTextColor(className) && v.color, className)} style={[{ fontFamily: v.fontFamily, letterSpacing: v.letterSpacing }, style]} {...rest} />;
}
