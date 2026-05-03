import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';

export type DailyWordView = 'today' | 'review';

type SegmentedControlProps = {
  activeView: DailyWordView;
  onChange: (view: DailyWordView) => void;
};

const options: Array<{ label: string; value: DailyWordView }> = [
  { label: 'Today', value: 'today' },
  { label: 'Review', value: 'review' },
];

export function SegmentedControl({
  activeView,
  onChange,
}: SegmentedControlProps) {
  return (
    <View style={styles.container}>
      {options.map(option => {
        const isActive = activeView === option.value;

        return (
          <Pressable
            accessibilityRole="button"
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              isActive && styles.optionActive,
              pressed && styles.optionPressed,
            ]}
          >
            <Text
              style={[styles.optionText, isActive && styles.optionTextActive]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    flexDirection: 'row',
    gap: spacing.xxs,
    padding: spacing.xxs,
  },
  option: {
    alignItems: 'center',
    borderRadius: 6,
    flex: 1,
    justifyContent: 'center',
    minHeight: 42,
  },
  optionActive: {
    backgroundColor: colors.surface,
  },
  optionPressed: {
    opacity: 0.78,
  },
  optionText: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: '700',
  },
  optionTextActive: {
    color: colors.textPrimary,
  },
});
