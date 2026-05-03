const palette = {
  blue50: '#E8F3FF',
  blue500: '#0064FF',
  blue600: '#0050D8',
  gray50: '#F9FAFB',
  gray100: '#F2F4F6',
  gray200: '#E5E8EB',
  gray500: '#8B95A1',
  gray700: '#4E5968',
  gray800: '#333D4B',
  gray900: '#191F28',
  white: '#FFFFFF',
} as const;

export const colors = {
  ...palette,
  accent: palette.blue500,
  accentPressed: palette.blue600,
  accentSoft: palette.blue50,
  background: palette.gray50,
  border: palette.gray200,
  surface: palette.white,
  surfaceMuted: palette.gray100,
  textMuted: palette.gray500,
  textPrimary: palette.gray900,
  textSecondary: palette.gray700,
  textStrong: palette.gray800,
} as const;
