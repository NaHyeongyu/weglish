import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';
import { AppText } from './AppText';

type PillTone = 'accent' | 'neutral';

type PillProps = {
  label: string;
  style?: StyleProp<ViewStyle>;
  tone?: PillTone;
};

export function Pill({ label, style, tone = 'neutral' }: PillProps) {
  return (
    <View style={[styles.base, toneStyles[tone], style]}>
      <AppText color={textColorByTone[tone]} variant="label">
        {label}
      </AppText>
    </View>
  );
}

const textColorByTone = {
  accent: 'accentPressed',
  neutral: 'textMuted',
} as const;

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.sm,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
  },
});

const toneStyles = StyleSheet.create({
  accent: {
    backgroundColor: colors.accentSoft,
  },
  neutral: {
    backgroundColor: colors.surfaceMuted,
  },
});
