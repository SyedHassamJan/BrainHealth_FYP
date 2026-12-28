import type { ComponentProps } from 'react';
import { View, type TextStyle } from 'react-native';

import { SegmentedControl } from '@/components/ui/controls';
import { Text } from '@/components/ui/Text';
import { useLanguageStore } from '@/store/languageStore';

type TextVariant = NonNullable<ComponentProps<typeof Text>['variant']>;

/** Taller lines for Urdu script; the system font is used because it has the Urdu glyphs. */
const URDU_LINE: Partial<Record<TextVariant, number>> = { heading: 36, body: 32, bodyStrong: 32, small: 28, label: 24 };

export function urduStyle(variant: TextVariant = 'body'): TextStyle {
  return { fontFamily: undefined, letterSpacing: 0, writingDirection: 'rtl', textAlign: 'right', lineHeight: URDU_LINE[variant] ?? 30 };
}

export function useContentLanguage() {
  return useLanguageStore((s) => s.content);
}

/**
 * Shows `ur` when the patient chose Urdu and a translation exists, otherwise
 * the English children. Display only: saved answers are always the English values.
 */
export function LText({ ur, children, variant = 'body', className }: { ur?: string | null; children: string | null | undefined; variant?: TextVariant; className?: string }) {
  const lang = useContentLanguage();
  if (lang === 'ur' && ur) {
    return (
      <Text variant={variant} className={className} style={urduStyle(variant)}>
        {ur}
      </Text>
    );
  }
  return (
    <Text variant={variant} className={className}>
      {children ?? ''}
    </Text>
  );
}

/** English / اردو switch for the support pathways, with the draft-translation note. */
export function LanguageToggle() {
  const lang = useLanguageStore((s) => s.content);
  const setLang = useLanguageStore((s) => s.setContent);
  return (
    <View className="gap-2">
      <SegmentedControl
        options={[
          { value: 'en', label: 'English' },
          { value: 'ur', label: 'اردو' },
        ]}
        value={lang}
        onChange={setLang}
      />
      {lang === 'ur' ? (
        <Text variant="small" style={urduStyle('small')}>
          اردو ترجمہ ابتدائی مسودہ ہے اور ابھی کسی ماہر نے اس کا جائزہ نہیں لیا۔ سوالنامے صرف انگریزی میں ہیں۔
        </Text>
      ) : null}
    </View>
  );
}
