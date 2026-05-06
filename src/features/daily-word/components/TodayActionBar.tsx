import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

type TodayActionBarProps = {
  bottomOffset: number;
  isAchieved: boolean;
  onMarkAchieved: () => void;
  onSecondaryPress: () => void;
};

export function TodayActionBar({
  bottomOffset,
  isAchieved,
  onMarkAchieved,
  onSecondaryPress,
}: TodayActionBarProps) {
  const primaryTextColor = isAchieved ? 'accentPressed' : 'white';

  return (
    <View
      pointerEvents="box-none"
      style={[styles.todayActionBar, { bottom: bottomOffset }]}
    >
      <Pressable
        accessibilityLabel="한번 더 볼래요"
        accessibilityRole="button"
        onPress={onSecondaryPress}
        style={({ pressed }) => [
          styles.floatingSecondaryAction,
          pressed && styles.floatingActionPressed,
        ]}
      >
        <AppText color="textSecondary" style={styles.floatingActionIcon}>
          ↻
        </AppText>
        <AppText
          color="textSecondary"
          style={styles.floatingActionText}
          variant="label"
        >
          한번 더
        </AppText>
      </Pressable>
      <Pressable
        accessibilityLabel="이해했어요"
        accessibilityRole="button"
        accessibilityState={{ disabled: isAchieved }}
        disabled={isAchieved}
        onPress={onMarkAchieved}
        style={({ pressed }) => [
          styles.floatingPrimaryAction,
          isAchieved && styles.floatingPrimaryActionDone,
          pressed && !isAchieved && styles.floatingActionPressed,
        ]}
      >
        <AppText color={primaryTextColor} style={styles.floatingActionIcon}>
          ✓
        </AppText>
        <AppText
          color={primaryTextColor}
          style={styles.floatingPrimaryText}
          variant="label"
        >
          이해했어요
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  todayActionBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.s,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    zIndex: 8,
  },
  floatingActionIcon: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 20,
  },
  floatingActionPressed: {
    opacity: 0.76,
  },
  floatingActionText: {
    fontSize: 14,
    lineHeight: 19,
  },
  floatingPrimaryAction: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 999,
    elevation: 2,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 46,
    minWidth: 142,
    paddingHorizontal: spacing.base,
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 6,
      width: 0,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  floatingPrimaryActionDone: {
    backgroundColor: colors.accentSoft,
  },
  floatingPrimaryText: {
    fontSize: 15,
    lineHeight: 20,
  },
  floatingSecondaryAction: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 46,
    minWidth: 112,
    paddingHorizontal: spacing.sm,
  },
});
