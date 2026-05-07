import { useCallback, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

type TodayActionBarProps = {
  bottomOffset: number;
  isAchieved: boolean;
  onMarkAchieved: () => void;
  onSecondaryPress: () => void;
};

type FloatingActionButtonProps = {
  accessibilityLabel: string;
  disabled?: boolean;
  icon: string;
  label: string;
  onPress: () => void;
  textColor: 'accentPressed' | 'textSecondary' | 'white';
  variant: 'primary' | 'secondary';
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
      <FloatingActionButton
        accessibilityLabel="한번 더 볼래요"
        icon="↻"
        label="한번 더"
        onPress={onSecondaryPress}
        textColor="textSecondary"
        variant="secondary"
      />
      <FloatingActionButton
        accessibilityLabel="이해했어요"
        disabled={isAchieved}
        icon="✓"
        label="이해했어요"
        onPress={onMarkAchieved}
        textColor={primaryTextColor}
        variant="primary"
      />
    </View>
  );
}

function FloatingActionButton({
  accessibilityLabel,
  disabled = false,
  icon,
  label,
  onPress,
  textColor,
  variant,
}: FloatingActionButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0)).current;
  const pulseScale = useRef(new Animated.Value(0.78)).current;
  const isAnimatingRef = useRef(false);
  const isPrimary = variant === 'primary';

  const handlePress = useCallback(() => {
    if (disabled || isAnimatingRef.current) {
      return;
    }

    isAnimatingRef.current = true;
    scale.setValue(1);
    pulseOpacity.setValue(0);
    pulseScale.setValue(0.94);

    const pressBounce = Animated.sequence([
      Animated.spring(scale, {
        damping: 20,
        mass: 0.55,
        stiffness: 420,
        toValue: 0.97,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        damping: 18,
        mass: 0.65,
        stiffness: 360,
        toValue: 1,
        useNativeDriver: true,
      }),
    ]);
    const pulse = Animated.sequence([
      Animated.timing(pulseOpacity, {
        duration: 24,
        toValue: isPrimary ? 0.16 : 0,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(pulseScale, {
          duration: 180,
          easing: Easing.out(Easing.quad),
          toValue: 1.14,
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          duration: 180,
          easing: Easing.out(Easing.quad),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    ]);

    Animated.parallel(isPrimary ? [pressBounce, pulse] : [pressBounce]).start(
      () => {
        isAnimatingRef.current = false;
      },
    );
    onPress();
  }, [disabled, isPrimary, onPress, pulseOpacity, pulseScale, scale]);

  return (
    <Animated.View
      style={[styles.floatingActionWrap, { transform: [{ scale }] }]}
    >
      {isPrimary ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.floatingActionPulse,
            {
              opacity: pulseOpacity,
              transform: [{ scale: pulseScale }],
            },
          ]}
        />
      ) : null}
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={handlePress}
        style={({ pressed }) => [
          isPrimary
            ? styles.floatingPrimaryAction
            : styles.floatingSecondaryAction,
          disabled && styles.floatingPrimaryActionDone,
          pressed && !disabled && styles.floatingActionPressed,
        ]}
      >
        <AppText color={textColor} style={styles.floatingActionIcon}>
          {icon}
        </AppText>
        <AppText
          color={textColor}
          style={
            isPrimary ? styles.floatingPrimaryText : styles.floatingActionText
          }
          variant="label"
        >
          {label}
        </AppText>
      </Pressable>
    </Animated.View>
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
  floatingActionPulse: {
    backgroundColor: colors.accent,
    borderRadius: 999,
    bottom: -2,
    left: -2,
    position: 'absolute',
    right: -2,
    top: -2,
  },
  floatingActionWrap: {
    position: 'relative',
  },
  floatingActionIcon: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 20,
  },
  floatingActionPressed: {
    opacity: 0.9,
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
