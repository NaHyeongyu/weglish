import { useEffect, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  UIManager,
  View,
} from 'react-native';

import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

type WordTipCardProps = {
  collapsible?: boolean;
  resetKey?: string;
  text: string;
};

export function WordTipCard({
  collapsible = false,
  resetKey,
  text,
}: WordTipCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const canToggle = collapsible && text.length > 70;

  useEffect(() => {
    setIsExpanded(false);
  }, [resetKey]);

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(value => !value);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.labelRow}>
          <View style={styles.labelDot} />
          <AppText style={styles.labelText} variant="label">
            Tip
          </AppText>
        </View>
      </View>
      <AppText
        color="textSecondary"
        ellipsizeMode="tail"
        numberOfLines={canToggle && !isExpanded ? 2 : undefined}
        style={styles.text}
        variant="body"
      >
        {text}
      </AppText>
      {canToggle ? (
        <Pressable
          accessibilityLabel={isExpanded ? 'Tip 접기' : 'Tip 더보기'}
          accessibilityRole="button"
          onPress={handleToggle}
          style={({ pressed }) => [
            styles.toggleButton,
            pressed && styles.toggleButtonPressed,
          ]}
        >
          <AppText style={styles.toggleText} variant="label">
            {isExpanded ? '접기' : '더보기'}
          </AppText>
          <View
            style={[
              styles.toggleChevron,
              isExpanded
                ? styles.toggleChevronExpanded
                : styles.toggleChevronCollapsed,
            ]}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFBEA',
    borderColor: '#F6DF86',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  labelDot: {
    backgroundColor: '#F5B800',
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  labelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  labelText: {
    color: colors.textStrong,
    lineHeight: 18,
  },
  text: {
    lineHeight: 25,
  },
  toggleButton: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: '#FFFDF4',
    borderColor: '#F0DEA2',
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.xxs,
    minHeight: 26,
    paddingHorizontal: spacing.xs,
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 2,
      width: 0,
    },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  toggleButtonPressed: {
    opacity: 0.72,
  },
  toggleChevron: {
    borderBottomColor: '#8A5A00',
    borderBottomWidth: 1.7,
    borderRightColor: '#8A5A00',
    borderRightWidth: 1.7,
    height: 6,
    width: 6,
  },
  toggleChevronCollapsed: {
    marginTop: -3,
    transform: [{ rotate: '45deg' }],
  },
  toggleChevronExpanded: {
    marginTop: 3,
    transform: [{ rotate: '225deg' }],
  },
  toggleText: {
    color: '#8A5A00',
    fontSize: 12,
    lineHeight: 16,
  },
});
