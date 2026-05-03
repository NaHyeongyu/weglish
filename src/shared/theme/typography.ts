import type { TextStyle } from 'react-native';

export const typography = {
  body: {
    fontSize: 17,
    lineHeight: 26,
  },
  bodyStrong: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 26,
  },
  button: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
  },
  display: {
    fontSize: 54,
    fontWeight: '800',
    lineHeight: 62,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
  },
} satisfies Record<string, TextStyle>;
