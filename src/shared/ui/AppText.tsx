import type { ReactNode } from 'react';
import type { StyleProp, TextStyle, TextProps } from 'react-native';
import { StyleSheet, Text } from 'react-native';

import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

type AppTextVariant = keyof typeof typography;
type AppTextColor = keyof typeof colors;

type AppTextProps = TextProps & {
  children: ReactNode;
  color?: AppTextColor;
  style?: StyleProp<TextStyle>;
  variant?: AppTextVariant;
};

export function AppText({
  children,
  color = 'textPrimary',
  style,
  variant = 'body',
  ...textProps
}: AppTextProps) {
  return (
    <Text
      {...textProps}
      style={[
        styles.base,
        typography[variant],
        { color: colors[color] },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
