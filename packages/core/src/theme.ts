import { createContext, createElement, useContext } from 'react';
import type React from 'react';

const forestColors = {
  primary: '#D5FC65',
  primaryBorder: '#2E3A34',
  link: '#D5FC65',
  outlineText: '#D5FC65',
  primarySoft: '#222B27',
  onPrimarySoft: '#D5FC65',
  accentLine: '#2E3A34',
  text: '#FFFFFF',
  textSecondary: '#C9D1CC',
  subtle: '#C9D1CC',
  background: '#151A18',
  onPrimary: '#151A18',
  onAccent: '#151A18',
  inputBorder: '#7E8C77',
  inputBackground: '#1C2320',
  success: '#4ADE80',
  danger: '#F87171',
  dangerBorder: '#EF4444',
  dangerBg: '#2D1618',
  onDangerBg: '#F87171',
  infoBg: '#222B27',
  onInfoBg: '#C9D1CC',
  infoIcon: '#D5FC65',
  tagBg: '#222B27',
  onTag: '#C9D1CC',
  brandGradient: ['#D5FC65', '#A3E635', '#4ADE80'],
  surface: '#1C2320',
  surfaceTint: '#222B27',
  surfaceElevated: '#222B27',
  primaryLink: '#D5FC65',
  primaryDark: '#D5FC65',
  primaryLight: '#222B27',
  muted: '#A9B6AC',
  border: '#2E3A34',
  errorBg: '#2D1618',
  errorText: '#F87171',
  infoText: '#C9D1CC',
  accent: '#D5FC65',
  frozen: '#64748B',
  cardStart: '#1C2320',
  cardEnd: '#26332D',
  lineTranslucent: 'rgba(255,255,255,0.12)',
} as const;

export const lightColors = forestColors;
export const darkColors = forestColors;
export const colors = forestColors;

export const fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
} as const;

export const typography = {
  display: { fontFamily: 'Manrope_800ExtraBold', fontSize: 42, lineHeight: 50.4, letterSpacing: -1.26 },
  h1: { fontFamily: 'Manrope_800ExtraBold', fontSize: 28, lineHeight: 33.6, letterSpacing: -0.84 },
  h2: { fontFamily: 'Manrope_700Bold', fontSize: 24, lineHeight: 28.8, letterSpacing: -0.72 },
  h3: { fontFamily: 'Manrope_700Bold', fontSize: 18, lineHeight: 21.6, letterSpacing: -0.54 },
  bodyLg: { fontFamily: 'Manrope_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  bodyLgBold: { fontFamily: 'Manrope_700Bold', fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  body: { fontFamily: 'Manrope_400Regular', fontSize: 14, lineHeight: 21, letterSpacing: 0 },
  bodyBold: { fontFamily: 'Manrope_700Bold', fontSize: 14, lineHeight: 21, letterSpacing: 0 },
  amount: { fontFamily: 'Manrope_700Bold', fontSize: 14, lineHeight: 16.8, letterSpacing: 0, fontVariant: ['tabular-nums'] },
  link: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
    lineHeight: 20.8,
    letterSpacing: 0,
    textDecorationLine: 'underline' as const,
  },
  label: { fontFamily: 'Manrope_600SemiBold', fontSize: 12, lineHeight: 16, letterSpacing: 1.2, textTransform: 'uppercase' as const },
  input: { fontFamily: 'Manrope_500Medium', fontSize: 14, lineHeight: 18, letterSpacing: 0 },
  button: { fontFamily: 'Manrope_700Bold', fontSize: 14, lineHeight: 18, letterSpacing: 0 },
  helperError: { fontFamily: 'Manrope_500Medium', fontSize: 14, lineHeight: 16.8, letterSpacing: 0 },
} as const;

export type TypographyVariant = keyof typeof typography;

export const radius = {
  button: 10,
  banner: 12,
  field: 10,
  card: 16,
  tag: 8,
  full: 999,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: radius.card,
  xl: radius.card,
  button: radius.button,
  pill: radius.full,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  screen: 24,
  buttonHeight: 52,
  buttonHorizontal: 20,
  fieldHeight: 52,
  fieldHorizontal: 12,
  labelGap: 8,
  bannerHeight: 40,
  shortcutSize: 45,
  shortcutIcon: 18,
  homeShortcutsGap: 20,
  moduleShortcutsGap: 24,
  listRowHeight: 70,
  headerHeight: 80,
  avatarSize: 40,
  tabBarHeight: 85,
  cardPadding: 20,
} as const;

export type ThemeColors = typeof lightColors;
type ColorScheme = 'dark';
interface ThemeValue {
  colors: ThemeColors | typeof darkColors;
  scheme: ColorScheme;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const value: ThemeValue = { scheme: 'dark', colors: forestColors };
  return createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): ThemeValue {
  const context = useContext(ThemeContext);
  return context ?? { scheme: 'dark', colors: forestColors };
}
