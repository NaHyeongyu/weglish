import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';
import { AppText } from './AppText';

export type SegmentedOption<Value extends string> = {
  label: string;
  value: Value;
};

type SegmentedControlProps<Value extends string> = {
  onChange: (value: Value) => void;
  options: ReadonlyArray<SegmentedOption<Value>>;
  style?: StyleProp<ViewStyle>;
  value: Value;
};

export function SegmentedControl<Value extends string>({
  onChange,
  options,
  style,
  value,
}: SegmentedControlProps<Value>) {
  return (
    <View style={[styles.container, style]}>
      {options.map(option => {
        const isActive = value === option.value;

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              isActive && styles.optionActive,
              pressed && styles.optionPressed,
            ]}
          >
            <AppText
              color={isActive ? 'accentPressed' : 'textMuted'}
              variant="button"
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.xxs,
    padding: spacing.xxs,
  },
  option: {
    alignItems: 'center',
    borderRadius: radii.sm,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
  optionActive: {
    backgroundColor: colors.surface,
  },
  optionPressed: {
    opacity: 0.78,
  },
});
