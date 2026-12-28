export type AmbientScene = 'water' | 'rain' | 'lake';

type Palette = {
  /** Three-stop vertical gradient, top to bottom. */
  sky: [string, string, string];
  /** Colour of the drifting glows. */
  glow: string;
  /** Colour of ripples, droplets and mist. */
  accent: string;
};

/**
 * Colours for each scene. The website's beige with faint washes of its blue, pink and lime: nothing
 * bright, nothing alarming. The scenes themselves are drawn in code
 * (AmbientBackground), so there are no media files to ship.
 */
export const AMBIENT_PALETTES: Record<AmbientScene, { light: Palette; dark: Palette }> = {
  water: {
    light: { sky: ['#f0ebe6', '#e4e8fb', '#f0ebe6'], glow: '#c9d4ff', accent: '#82a0ff' },
    dark: { sky: ['#161412', '#1b2138', '#161412'], glow: '#33427e', accent: '#82a0ff' },
  },
  rain: {
    light: { sky: ['#f0ebe6', '#f5e3f3', '#f0ebe6'], glow: '#f0befa', accent: '#b98ac6' },
    dark: { sky: ['#161412', '#291f2d', '#161412'], glow: '#573a60', accent: '#c79ad2' },
  },
  lake: {
    light: { sky: ['#f0ebe6', '#f0ebe6', '#eaf0d6'], glow: '#f6d3f9', accent: '#cfd8fb' },
    dark: { sky: ['#161412', '#1a1b24', '#1b2017'], glow: '#4a3550', accent: '#3a4778' },
  },
};
