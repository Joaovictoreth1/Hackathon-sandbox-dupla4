import { loginDesign, palette, seniorPalette } from '../../core-design-system/tokens';

export { loginDesign };

export const lightColors = {
  primary: '#6200FF',
  primaryLink: '#6820FF',
  primaryDark: '#29008A',
  primaryLight: '#E9E9FF',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceTint: '#E9E9FF',
  surfaceElevated: '#F5F6F7',
  text: '#141316',
  muted: '#5B5866',
  border: '#DCDCF5',
  danger: '#C62828',
  errorBg: '#FFE8D7',
  errorText: '#570508',
  infoBg: '#CFDCFF',
  infoText: '#0F2E7F',
  success: '#2B8624',
  accent: '#A4ACFF',
};

export const darkColors = {
  primary: palette.primary,
  primaryLink: palette.accent,
  primaryDark: palette.accent,
  primaryLight: palette.tint,
  background: palette.background,
  surface: palette.surface,
  surfaceTint: palette.tint,
  surfaceElevated: palette.elevated,
  text: palette.text,
  muted: palette.muted,
  border: palette.border,
  danger: palette.error,
  errorBg: palette.errorBackground,
  errorText: palette.errorText,
  infoBg: palette.infoBackground,
  infoText: palette.infoText,
  success: palette.success,
  accent: palette.accent,
};

export const colors = {
  ...seniorPalette,
  background: seniorPalette.canvas,
  surfaceTint: seniorPalette.soft,
  surfaceElevated: seniorPalette.soft,
  text: seniorPalette.ink,
  border: seniorPalette.line,
  primaryDark: seniorPalette.brand,
  primaryLink: seniorPalette.brand,
  primaryLight: seniorPalette.soft,
  errorBg: seniorPalette.dangerSoft,
  errorText: seniorPalette.danger,
  infoBg: seniorPalette.mint,
  infoText: seniorPalette.positive,
  success: seniorPalette.positive,
};

export const typography = {
  hero: loginDesign.titleSize,
  title: 32,
  value: 30,
  heading: 22,
  body: 16,
  label: 14,
  caption: 13,
  small: 12,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};
