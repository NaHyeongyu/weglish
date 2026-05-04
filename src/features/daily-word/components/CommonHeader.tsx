import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../../shared/theme/colors';
import { AppText } from '../../../shared/ui';

type CommonHeaderProps = {
  onBack?: () => void;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
  title: string;
};

export function CommonHeader({
  onBack,
  right,
  style,
  title,
}: CommonHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      {onBack ? (
        <Pressable
          accessibilityLabel="뒤로가기"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
        >
          <View style={styles.backChevron} />
        </Pressable>
      ) : null}
      <AppText
        color="textPrimary"
        numberOfLines={1}
        style={styles.title}
        variant="sectionTitle"
      >
        {title}
      </AppText>
      {right ? <View style={styles.rightArea}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    height: 36,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    top: 4,
    width: 36,
    zIndex: 1,
  },
  backButtonPressed: {
    opacity: 0.72,
  },
  backChevron: {
    borderBottomColor: colors.textStrong,
    borderBottomWidth: 2,
    borderLeftColor: colors.textStrong,
    borderLeftWidth: 2,
    height: 9,
    marginLeft: 3,
    transform: [{ rotate: '45deg' }],
    width: 9,
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    position: 'relative',
  },
  rightArea: {
    position: 'absolute',
    right: 0,
    top: 4,
  },
  title: {
    left: 52,
    lineHeight: 26,
    position: 'absolute',
    right: 52,
    textAlign: 'center',
  },
});
