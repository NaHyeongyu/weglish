import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';

type SurfaceVariant = 'accent' | 'default' | 'muted';

type SurfaceProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: SurfaceVariant;
};

export function Surface({
  children,
  style,
  variant = 'default',
}: SurfaceProps) {
  return (
    <View style={[styles.base, variantStyles[variant], style]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    padding: spacing.base,
  },
});

const variantStyles = StyleSheet.create({
  accent: {
    backgroundColor: colors.accentSoft,
  },
  default: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
  },
});
