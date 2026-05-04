import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
type SpeechButtonSize = 'regular' | 'small';

type SpeechButtonProps = {
  accessibilityLabel?: string;
  onSpeakText: (text: string) => void;
  size?: SpeechButtonSize;
  style?: StyleProp<ViewStyle>;
  text: string;
};

export function SpeechButton({
  accessibilityLabel = '발음 듣기',
  onSpeakText,
  size = 'regular',
  style,
  text,
}: SpeechButtonProps) {
  const isDisabled = text.trim().length === 0;

  return (
    <Pressable
      accessibilityHint="영어 발음을 재생합니다."
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={() => onSpeakText(text)}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      <View style={[styles.icon, iconSizeStyles[size]]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderColor: '#CFE3FF',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 999,
    flexShrink: 0,
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  icon: {
    borderBottomColor: 'transparent',
    borderLeftColor: colors.accentPressed,
    borderRightColor: 'transparent',
    borderTopColor: 'transparent',
    borderBottomWidth: 5,
    borderLeftWidth: 8,
    borderRightWidth: 0,
    borderTopWidth: 5,
    marginLeft: 2,
  },
  pressed: {
    opacity: 0.78,
  },
});

const sizeStyles = StyleSheet.create({
  regular: {
    height: 38,
    width: 38,
  },
  small: {
    height: 30,
    width: 30,
  },
});

const iconSizeStyles = StyleSheet.create({
  regular: {
    borderBottomWidth: 5,
    borderLeftWidth: 8,
    borderTopWidth: 5,
  },
  small: {
    borderBottomWidth: 4,
    borderLeftWidth: 6,
    borderTopWidth: 4,
  },
});
