import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

export type DailyWordView = 'today' | 'review' | 'myPage';
type TabIconName = 'today' | 'review' | 'myPage';

type SegmentedControlProps = {
  activeView: DailyWordView;
  onChange: (view: DailyWordView) => void;
  style?: StyleProp<ViewStyle>;
};

const options: Array<{
  icon: TabIconName;
  label: string;
  value: DailyWordView;
}> = [
  { icon: 'today', label: '투데이', value: 'today' },
  { icon: 'review', label: '리뷰', value: 'review' },
  { icon: 'myPage', label: '마이페이지', value: 'myPage' },
];

export function SegmentedControl({
  activeView,
  onChange,
  style,
}: SegmentedControlProps) {
  return (
    <View style={[styles.container, style]}>
      {options.map(option => {
        const isActive = activeView === option.value;
        const tintColor = isActive ? colors.accentPressed : colors.textMuted;

        return (
          <Pressable
            accessibilityLabel={`${option.label} 탭`}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.tabItem,
              pressed && styles.tabItemPressed,
            ]}
          >
            <TabIcon color={tintColor} name={option.icon} />
            <AppText
              adjustsFontSizeToFit
              color={isActive ? 'accentPressed' : 'textMuted'}
              minimumFontScale={0.86}
              numberOfLines={1}
              style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              variant="label"
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

type TabIconProps = {
  color: string;
  name: TabIconName;
};

function TabIcon({ color, name }: TabIconProps) {
  if (name === 'today') {
    return (
      <View style={styles.iconFrame}>
        <View style={[styles.calendarIcon, { borderColor: color }]}>
          <View style={[styles.calendarTop, { backgroundColor: color }]} />
          <View style={styles.calendarBody}>
            <View style={[styles.calendarLine, { backgroundColor: color }]} />
            <View
              style={[styles.calendarLineShort, { backgroundColor: color }]}
            />
          </View>
        </View>
      </View>
    );
  }

  if (name === 'review') {
    return (
      <View style={styles.iconFrame}>
        <View style={styles.reviewIcon}>
          <View style={styles.reviewRow}>
            <View style={[styles.reviewDot, { borderColor: color }]} />
            <View style={[styles.reviewLine, { backgroundColor: color }]} />
          </View>
          <View style={styles.reviewRow}>
            <View style={[styles.reviewDot, { borderColor: color }]} />
            <View
              style={[styles.reviewLineShort, { backgroundColor: color }]}
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.iconFrame}>
      <View style={[styles.profileCircle, { borderColor: color }]}>
        <View style={[styles.profileHead, { borderColor: color }]} />
        <View style={[styles.profileShoulders, { borderColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  calendarBody: {
    gap: 3,
    paddingHorizontal: 3,
    paddingTop: 4,
  },
  calendarIcon: {
    borderRadius: 5,
    borderWidth: 2,
    height: 20,
    overflow: 'hidden',
    width: 21,
  },
  calendarLine: {
    borderRadius: 999,
    height: 2,
    width: 11,
  },
  calendarLineShort: {
    borderRadius: 999,
    height: 2,
    width: 8,
  },
  calendarTop: {
    height: 5,
    width: '100%',
  },
  container: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingTop: spacing.xs,
  },
  iconFrame: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  profileCircle: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 2,
    height: 23,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 23,
  },
  profileHead: {
    borderRadius: 4,
    borderWidth: 2,
    height: 8,
    marginTop: 2,
    width: 8,
  },
  profileShoulders: {
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 2,
    height: 6,
    marginTop: 2,
    width: 14,
  },
  reviewDot: {
    borderRadius: 3,
    borderWidth: 2,
    height: 6,
    width: 6,
  },
  reviewIcon: {
    gap: 5,
  },
  reviewLine: {
    borderRadius: 999,
    height: 3,
    width: 14,
  },
  reviewLineShort: {
    borderRadius: 999,
    height: 3,
    width: 10,
  },
  reviewRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xxs,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.xs,
  },
  tabItemPressed: {
    opacity: 0.72,
  },
  tabLabel: {
    fontSize: 12,
    lineHeight: 15,
    textAlign: 'center',
  },
  tabLabelActive: {
    fontWeight: '800',
  },
});
