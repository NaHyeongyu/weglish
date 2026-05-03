import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet } from 'react-native';

import { colors } from '../theme/colors';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';
import { AppText } from './AppText';

type ButtonVariant = 'primary' | 'secondary' | 'soft';
type ButtonSize = 'medium' | 'small';

type ButtonProps = {
  disabled?: boolean;
  label: string;
  onPress: PressableProps['onPress'];
  size?: ButtonSize;
  style?: StyleProp<ViewStyle>;
  variant?: ButtonVariant;
};

export function Button({
  disabled = false,
  label,
  onPress,
  size = 'medium',
  style,
  variant = 'primary',
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        variantStyles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <AppText color={textColorByVariant[variant]} variant="button">
        {label}
      </AppText>
    </Pressable>
  );
}

const textColorByVariant = {
  primary: 'white',
  secondary: 'textStrong',
  soft: 'accentPressed',
} as const;

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: radii.md,
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.78,
  },
});

const sizeStyles = StyleSheet.create({
  medium: {
    minHeight: 54,
    paddingHorizontal: spacing.base,
  },
  small: {
    minHeight: 38,
    minWidth: 92,
    paddingHorizontal: spacing.sm,
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.accent,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  soft: {
    backgroundColor: colors.accentSoft,
  },
});
