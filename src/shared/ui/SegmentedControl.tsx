import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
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
              pressed && styles.optionPressed,
            ]}
          >
            <AppText
              color={isActive ? 'accentPressed' : 'textMuted'}
              variant="button"
            >
              {option.label}
            </AppText>
            <View
              style={[
                styles.activeIndicator,
                isActive && styles.activeIndicatorVisible,
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  activeIndicator: {
    backgroundColor: 'transparent',
    borderRadius: 999,
    height: 3,
    marginTop: spacing.xxs,
    width: 18,
  },
  activeIndicatorVisible: {
    backgroundColor: colors.accent,
  },
  container: {
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingTop: spacing.xxs,
  },
  option: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
  optionPressed: {
    opacity: 0.78,
  },
});
