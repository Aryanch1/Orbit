import { useWindowDimensions } from 'react-native';

/**
 * Orbit design tokens — one consistent system for the whole app.
 *
 * Identity: "orbit rings". Deep space indigo (#312E81) is the primary,
 * electric violet (#7C3AED) the accent, orbit cyan (#06B6D4) the
 * highlight, on a light lavender-white ground (#F7F6FF) with ink
 * (#1B1B2F). Rounded and orbital throughout: ring motifs (story rings,
 * orbiting satellite refresh, ringed avatars), big soft photo cards,
 * and a raised violet gradient "+" in the bottom tab bar. Unbounded
 * (700/800) is the display face — deliberately different from Fredoka
 * (PetPal), Plus Jakarta Sans (BillBeacon), Bitter (RecycleRight),
 * Outfit (SkillSwapLocal), Sora, Fraunces, Bricolage Grotesque,
 * Archivo, Space Grotesk, DM Serif Display, Bebas Neue and Lora.
 * Navigation is a bottom tab bar (Feed, Discover, Notifications,
 * Profile) with a raised center Create button — no top segmented tabs,
 * no carousel home, no cocoa/coral. Home leads with a stories rail
 * (gradient story rings, 24h expiry), then a photo post feed of big
 * rounded cards.
 */

export const palette = {
  // Brand — deep space indigo.
  primary: '#312E81',
  primaryDeep: '#1E1B4B',
  primaryLight: '#6366F1',
  primarySoft: '#E4E2FF',
  primaryPale: '#EFEDFF',
  // Electric violet — the one accent, for key CTAs and rings.
  violet: '#7C3AED',
  violetDeep: '#5B21B6',
  violetSoft: '#EDE9FE',
  // Orbit cyan — highlight for rings, satellites and big numbers.
  cyan: '#06B6D4',
  cyanDeep: '#0891B2',
  cyanSoft: '#CFF6FD',
  // Status colors.
  like: '#E11D74',
  likeSoft: '#FDE7F0',
  done: '#059669',
  doneSoft: '#D1FAE5',
  // Ground — light lavender-white.
  ground: '#F7F6FF',
  // Neutrals (violet tinted so the whole UI feels one family).
  ink: '#1B1B2F',
  body: '#55556E',
  muted: '#9A9AB3',
  line: 'rgba(27, 27, 47, 0.10)',
  surface: '#FFFFFF',
  glass: 'rgba(255, 255, 255, 0.62)',
  glassStrong: 'rgba(255, 255, 255, 0.88)',
  sheet: 'rgba(255, 255, 255, 0.94)',
  // Orbit background stops — lavender-white, indigo tint, violet tint.
  aurora: ['#F7F6FF', '#EFEDFF', '#EDE9FE'] as const,
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  error: '#DC2626',
  errorSoft: '#FEE2E2',
  success: '#059669',
  successSoft: '#D1FAE5',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 12,
  md: 18,
  card: 30,
  sheet: 38,
  pill: 999,
  input: 24,
} as const;

/**
 * Display typeface — Unbounded (bundled via @expo-google-fonts/unbounded,
 * loaded in app/_layout.tsx). Used for headlines, screen titles and big
 * numbers; body text stays on the system font.
 */
export const font = {
  display: 'Unbounded_800ExtraBold',
  bold: 'Unbounded_700Bold',
} as const;

export const type = {
  display: { fontFamily: font.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.3 },
  displayWide: { fontFamily: font.display, fontSize: 44, lineHeight: 48, letterSpacing: -0.3 },
  title: { fontFamily: font.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;

export const shadows = {
  card: {
    shadowColor: '#1B1B2F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 6,
  },
  glow: {
    shadowColor: '#312E81',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  violetGlow: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 8,
  },
  float: {
    shadowColor: '#1B1B2F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';

export interface Responsive {
  breakpoint: Breakpoint;
  width: number;
  /** Max width for the centered content column. */
  contentMaxWidth: number;
  /** Horizontal page padding. */
  pad: number;
  /** Columns for card grids. */
  columns: number;
  /** Two-pane list + detail layout (foldable unfolded / tablet / desktop). */
  twoPane: boolean;
  display: typeof type.display | typeof type.displayWide;
}

export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) {
    return {
      breakpoint: 'compact',
      width,
      contentMaxWidth: width,
      pad: 20,
      columns: 1,
      twoPane: false,
      display: type.display,
    };
  }
  if (width < 840) {
    return {
      breakpoint: 'medium',
      width,
      contentMaxWidth: 640,
      pad: 28,
      columns: 1,
      twoPane: false,
      display: type.displayWide,
    };
  }
  if (width < 1280) {
    return {
      breakpoint: 'wide',
      width,
      contentMaxWidth: 1024,
      pad: 32,
      columns: 2,
      twoPane: true,
      display: type.displayWide,
    };
  }
  return {
    breakpoint: 'desktop',
    width,
    contentMaxWidth: 1120,
    pad: 40,
    columns: 3,
    twoPane: true,
    display: type.displayWide,
  };
}
