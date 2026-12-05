import { createContext, createElement, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import type React from 'react';

export const lightColors = {
  primary: '#6200FF',
  primaryBorder: '#5C00F0',
  link: '#6820FF',
  outlineText: '#5C00F0',
  primarySoft: '#E9E9FF',
  onPrimarySoft: '#29008A',
  accentLine: '#A4ACFF',
  text: '#141316',
  textSecondary: '#3A383E',
  background: '#FFFFFF',
  onPrimary: '#FFFFFF',
  inputBorder: '#DDDCE2',
  inputBackground: '#FFFFFF',
  success: '#2B8624',
  danger: '#E02E13',
  dangerBorder: '#9F0A10',
  dangerBg: '#FFE8D7',
  onDangerBg: '#570508',
  infoBg: '#CFDCFF',
  onInfoBg: '#0F2E7F',
  infoIcon: '#1B4AC5',
  tagBg: '#F5F6F7',
  onTag: '#3A383E',
  brandGradient: ['#08EDFF', '#6100FF', '#FF0097'],
  surface: '#FFFFFF',
  surfaceTint: '#E9E9FF',
  surfaceElevated: '#F5F6F7',
  primaryLink: '#6820FF',
  primaryDark: '#29008A',
  primaryLight: '#E9E9FF',
  muted: '#3A383E',
  border: '#DDDCE2',
  errorBg: '#FFE8D7',
  errorText: '#570508',
  infoText: '#0F2E7F',
  accent: '#A4ACFF',
} as const;

export const darkColors = {
  ...lightColors,
  primaryBorder: '#29008A',
  primarySoft: '#150054',
  onPrimarySoft: '#A4ACFF',
  accentLine: '#29008A',
  text: '#FFFFFF',
  textSecondary: '#FFFFFF',
  background: '#000000',
  onPrimary: '#FFFFFF',
  inputBorder: '#3A383E',
  inputBackground: '#000000',
  infoBg: '#0F2E7F',
  onInfoBg: '#CFDCFF',
  infoIcon: '#CFDCFF',
  tagBg: '#141316',
  onTag: '#FFFFFF',
  surface: '#000000',
  surfaceTint: '#150054',
  surfaceElevated: '#141316',
  primaryLink: '#A4ACFF',
  primaryDark: '#A4ACFF',
  primaryLight: '#150054',
  muted: '#FFFFFF',
  border: '#3A383E',
  infoText: '#CFDCFF',
  accent: '#29008A',
} as const;

export const colors = lightColors;

export const typography = {
  display: { fontFamily: 'Figtree_700Bold', fontSize: 42, lineHeight: 50.4, letterSpacing: 0 },
  h1: { fontFamily: 'Figtree_700Bold', fontSize: 28, lineHeight: 33.6, letterSpacing: 0 },
  h2: { fontFamily: 'Figtree_700Bold', fontSize: 24, lineHeight: 28.8, letterSpacing: 0 },
  h3: { fontFamily: 'Figtree_700Bold', fontSize: 18, lineHeight: 21.6, letterSpacing: 0 },
  bodyLg: { fontFamily: 'Figtree_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  bodyLgBold: { fontFamily: 'Figtree_700Bold', fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  body: { fontFamily: 'Figtree_400Regular', fontSize: 14, lineHeight: 21, letterSpacing: 0 },
  bodyBold: { fontFamily: 'Figtree_700Bold', fontSize: 14, lineHeight: 21, letterSpacing: 0 },
  amount: { fontFamily: 'Figtree_700Bold', fontSize: 14, lineHeight: 16.8, letterSpacing: 0 },
  link: {
    fontFamily: 'Figtree_600SemiBold',
    fontSize: 16,
    lineHeight: 20.8,
    letterSpacing: 0,
    textDecorationLine: 'underline' as const,
  },
  label: { fontFamily: 'NotoSans_500Medium', fontSize: 12, lineHeight: 12, letterSpacing: 0 },
  input: { fontFamily: 'NotoSans_500Medium', fontSize: 14, lineHeight: 14, letterSpacing: 0 },
  button: { fontFamily: 'NotoSans_500Medium', fontSize: 14, lineHeight: 14, letterSpacing: 0 },
  helperError: { fontFamily: 'NotoSans_500Medium', fontSize: 14, lineHeight: 16.8, letterSpacing: 0 },
} as const;

export type TypographyVariant = keyof typeof typography;

export const radius = {
  button: 4,
  banner: 4,
  field: 8,
  card: 8,
  tag: 8,
  full: 999,
} as const;

export const radii = {
  sm: radius.field,
  md: radius.field,
  lg: radius.card,
  xl: radius.card,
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
  buttonHeight: 45,
  buttonHorizontal: 20,
  fieldHeight: 45,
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
  cardPadding: 24,
} as const;

export type ThemeColors = typeof lightColors;
type ColorScheme = 'light' | 'dark';
interface ThemeValue {
  colors: ThemeColors | typeof darkColors;
  scheme: ColorScheme;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();
  const scheme: ColorScheme = colorScheme === 'dark' ? 'dark' : 'light';
  const value = useMemo(
    () => ({ scheme, colors: scheme === 'dark' ? darkColors : lightColors }),
    [scheme],
  );
  return createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): ThemeValue {
  const context = useContext(ThemeContext);
  const colorScheme = useColorScheme();
  const scheme: ColorScheme = context?.scheme ?? (colorScheme === 'dark' ? 'dark' : 'light');
  return context ?? { scheme, colors: scheme === 'dark' ? darkColors : lightColors };
}
