import type { EmotionLabel } from '@/types';

/**
 * Design tokens. LIGHT values must match src/global.css; DARK values are applied
 * at runtime through NativeWind's VariableContextProvider (see ThemeProvider).
 *
 * The same brand as the website (brainhealth-frontend/src/app/globals.css): warm
 * beige, near-black text, royal blue, and flat pink, orange and lime accents.
 * `lavender` is the website's pink family, darkened where it has to be readable
 * as an icon. NO red on support surfaces: help is offered warmly.
 */
export type ColorScheme = 'light' | 'dark';

export const palette = {
  light: {
    canvas: '#f0ebe6',
    surface: '#ffffff',
    sunken: '#e8e1da',
    line: '#ddd5cc',
    ink: '#1a1a1a',
    inkSoft: '#555555',
    inkFaint: '#767069',
    primary: '#4b69f0',
    primaryStrong: '#3452d1',
    primarySoft: '#e0e6fd',
    primaryInk: '#ffffff',
    lavender: '#9c4fb3',
    lavenderSoft: '#f7dffb',
    peach: '#f5693c',
    peachSoft: '#fde3d8',
    rose: '#a0325a',
    roseSoft: '#f6dce6',
    sage: '#29725f',
    sageSoft: '#e6fab9',
    support: '#fbf0ea',
    supportLine: '#f1d9cc',
    supportInk: '#7a4b3c',
  },
  dark: {
    canvas: '#161412',
    surface: '#22201d',
    sunken: '#2d2a26',
    line: '#3d3832',
    ink: '#f5f0ea',
    inkSoft: '#c2b9af',
    inkFaint: '#968d83',
    primary: '#82a0ff',
    primaryStrong: '#a8bcff',
    primarySoft: '#262f55',
    primaryInk: '#10163a',
    lavender: '#f0befa',
    lavenderSoft: '#3d2a43',
    peach: '#ff9a78',
    peachSoft: '#452a1f',
    rose: '#ee9dbb',
    roseSoft: '#44232f',
    sage: '#a9dd8f',
    sageSoft: '#27381f',
    support: '#2e2420',
    supportLine: '#4a372f',
    supportInk: '#f0cdbb',
  },
} as const;

export type Palette = { [K in keyof (typeof palette)['light']]: string };

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** { canvas: '#..' } -> { '--color-canvas': '#..' } for VariableContextProvider. */
export function toCssVars(p: Palette): Record<string, string> {
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [`--color-${kebab(k)}`, v]));
}

export const cssVars: Record<ColorScheme, Record<string, string>> = {
  light: toCssVars(palette.light),
  dark: toCssVars(palette.dark),
};

/** Custom font files are one family per weight, so weights are separate names. */
export const fonts = {
  display: 'Epilogue_900Black',
  heading: 'Epilogue_800ExtraBold',
  headingMedium: 'Epilogue_700Bold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodySemibold: 'DMSans_600SemiBold',
  bodyBold: 'DMSans_700Bold',
} as const;

/** The website's page-transition colours, used by the scribble. */
export const scribbleColors = ['#4b69f0', '#29725f', '#f0befa', '#f5693c', '#3452d1'] as const;

/** A whisper of a shadow: the website's cards are flat. */
export const softShadow = {
  shadowColor: '#3a2f25',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.05,
  shadowRadius: 14,
  elevation: 1,
} as const;


export const emotions: Record<EmotionLabel, { label: string; tint: string }> = {
  joy: { label: 'Joyful', tint: '#f6e3a6' },
  neutral: { label: 'Calm', tint: '#d5e3e0' },
  sadness: { label: 'Low', tint: '#c9dcf0' },
  fear: { label: 'Anxious', tint: '#ddd5f1' },
  anger: { label: 'Frustrated', tint: '#f0c9be' },
  surprise: { label: 'Surprised', tint: '#f7d3c0' },
  disgust: { label: 'Uneasy', tint: '#d3e2c6' },
};

/** Order shown when picking a mood: gentle, most common first. */
export const moodOrder: EmotionLabel[] = ['joy', 'neutral', 'sadness', 'fear', 'anger', 'surprise', 'disgust'];

export const emotionLabel = (e?: EmotionLabel | null) => (e ? emotions[e]?.label ?? 'Calm' : 'Calm');

/** The four risk-indicator categories the fusion layer reports, each with a distinct, calm accent. */
export const RISK_CONDITIONS = {
  depressionRisk: { label: 'Depression', color: { light: palette.light.primary, dark: palette.dark.primary } },
  anxietyRisk: { label: 'Anxiety', color: { light: palette.light.lavender, dark: palette.dark.lavender } },
  stressRisk: { label: 'Stress', color: { light: palette.light.peach, dark: palette.dark.peach } },
  ocdRisk: { label: 'OCD symptoms', color: { light: palette.light.rose, dark: palette.dark.rose } },
} as const;

/**
 * Display bands for a 0-100 risk indicator, matching the backend's own
 * `FUSION.levelBounds` (<25 Low, <50 Mild, <75 Moderate, else High). Colors stay
 * within the calm palette on purpose — nothing on this screen turns alarm-red.
 */
export function riskLevel(score: number): { label: string; tone: 'sage' | 'primary' | 'peach' | 'rose' } {
  if (score < 25) return { label: 'Low', tone: 'sage' };
  if (score < 50) return { label: 'Mild', tone: 'primary' };
  if (score < 75) return { label: 'Moderate', tone: 'peach' };
  return { label: 'High', tone: 'rose' };
}
