import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

export function DailyWordLoadingState() {
  const pulseOpacity = useRef(new Animated.Value(0.58)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseOpacity, {
          duration: 760,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          duration: 760,
          toValue: 0.58,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [pulseOpacity]);

  const pulseStyle = { opacity: pulseOpacity };

  return (
    <View
      accessibilityLabel="오늘의 표현을 준비하는 중"
      accessibilityRole="progressbar"
      style={styles.container}
    >
      <View style={styles.headerRow}>
        <Animated.View style={[styles.dateSkeleton, pulseStyle]} />
        <Animated.View style={[styles.badgeSkeleton, pulseStyle]} />
      </View>

      <View style={styles.expressionCard}>
        <View style={styles.heroArea}>
          <View style={styles.heroTextGroup}>
            <Animated.View style={[styles.titleLineWide, pulseStyle]} />
            <Animated.View style={[styles.titleLineShort, pulseStyle]} />
          </View>
          <Animated.View style={[styles.playSkeleton, pulseStyle]} />
          <Animated.View style={[styles.meaningLine, pulseStyle]} />
        </View>

        <View style={styles.exampleArea}>
          <Animated.View style={[styles.sectionLabelLine, pulseStyle]} />
          <Animated.View style={[styles.exampleLineWide, pulseStyle]} />
          <Animated.View style={[styles.exampleLineShort, pulseStyle]} />
        </View>
      </View>

      <View style={styles.tipCard}>
        <View style={styles.cardHeader}>
          <Animated.View style={[styles.tipLabelLine, pulseStyle]} />
        </View>
        <Animated.View style={[styles.tipLineWide, pulseStyle]} />
        <Animated.View style={[styles.tipLineShort, pulseStyle]} />
      </View>

      <View style={styles.inputCard}>
        <Animated.View style={[styles.inputLabelLine, pulseStyle]} />
        <View style={styles.inputInner}>
          <Animated.View style={[styles.inputLineWide, pulseStyle]} />
          <Animated.View style={[styles.inputLineShort, pulseStyle]} />
        </View>
      </View>

      <View style={styles.loadingTextRow}>
        <View style={styles.loadingDot} />
        <AppText color="textMuted" variant="label">
          오늘의 표현을 준비하고 있어요
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badgeSkeleton: {
    backgroundColor: '#DCEBFF',
    borderRadius: 999,
    height: 28,
    width: 88,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  container: {
    gap: spacing.sm,
    paddingBottom: 96,
  },
  dateSkeleton: {
    backgroundColor: colors.gray200,
    borderRadius: 999,
    height: 22,
    width: 180,
  },
  exampleArea: {
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    padding: spacing.base,
  },
  exampleLineShort: {
    backgroundColor: colors.gray100,
    borderRadius: 999,
    height: 17,
    width: '52%',
  },
  exampleLineWide: {
    backgroundColor: colors.gray200,
    borderRadius: 999,
    height: 20,
    width: '76%',
  },
  expressionCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 10,
      width: 0,
    },
    shadowOpacity: 0.08,
    shadowRadius: 22,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  heroArea: {
    gap: spacing.base,
    paddingBottom: spacing.base,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.lg,
  },
  heroTextGroup: {
    gap: spacing.sm,
  },
  inputCard: {
    backgroundColor: colors.surface,
    borderColor: '#EDF1F5',
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.base,
  },
  inputInner: {
    backgroundColor: colors.gray50,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    minHeight: 92,
    padding: spacing.base,
  },
  inputLabelLine: {
    backgroundColor: '#DCEBFF',
    borderRadius: 999,
    height: 18,
    width: 138,
  },
  inputLineShort: {
    backgroundColor: colors.gray100,
    borderRadius: 999,
    height: 17,
    width: '44%',
  },
  inputLineWide: {
    backgroundColor: colors.gray200,
    borderRadius: 999,
    height: 18,
    width: '86%',
  },
  loadingDot: {
    backgroundColor: colors.accent,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  loadingTextRow: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  meaningLine: {
    backgroundColor: colors.gray200,
    borderRadius: 999,
    height: 22,
    width: '62%',
  },
  playSkeleton: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    height: 38,
    marginTop: -spacing.xl,
    width: 38,
  },
  sectionLabelLine: {
    backgroundColor: '#DCEBFF',
    borderRadius: 999,
    height: 18,
    width: 88,
  },
  tipCard: {
    backgroundColor: '#FFFBEA',
    borderColor: '#F6DF86',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
  },
  tipLabelLine: {
    backgroundColor: '#F5B800',
    borderRadius: 999,
    height: 18,
    width: 56,
  },
  tipLineShort: {
    backgroundColor: '#F5E8B5',
    borderRadius: 999,
    height: 18,
    width: '58%',
  },
  tipLineWide: {
    backgroundColor: '#F0DEA2',
    borderRadius: 999,
    height: 18,
    width: '92%',
  },
  titleLineShort: {
    backgroundColor: colors.gray200,
    borderRadius: 999,
    height: 34,
    width: '58%',
  },
  titleLineWide: {
    backgroundColor: colors.gray200,
    borderRadius: 999,
    height: 34,
    width: '78%',
  },
});
