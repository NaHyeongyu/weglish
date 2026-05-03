import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DailyWord, LearningStatus } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';

type DailyWordCardProps = {
  onMarkAgain: () => void;
  onMarkAchieved: () => void;
  onOpenReview: () => void;
  status: LearningStatus;
  word: DailyWord;
};

export function DailyWordCard({
  onMarkAgain,
  onMarkAchieved,
  onOpenReview,
  status,
  word,
}: DailyWordCardProps) {
  const isAchieved = status === 'achieve';
  const handleReviewPress = () => {
    onMarkAgain();
    onOpenReview();
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>TODAY'S PATTERN</Text>
        <Text style={styles.status}>{getStatusLabel(status)}</Text>
      </View>
      <View style={styles.wordBlock}>
        <Text
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          numberOfLines={1}
          style={styles.word}
        >
          {word.phrase}
        </Text>
        <Text style={styles.metadata}>
          {word.level} · {word.category}
        </Text>
      </View>
      <Text style={styles.meaning}>{word.meaningKo}</Text>
      <Text style={styles.example}>{word.example}</Text>
      <Text style={styles.exampleKo}>{word.exampleKo}</Text>
      {word.note ? <Text style={styles.note}>{word.note}</Text> : null}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onMarkAchieved}
          style={({ pressed }) => [
            styles.primaryButton,
            isAchieved && styles.primaryButtonDone,
            pressed && styles.primaryButtonPressed,
          ]}
        >
          <Text
            style={[
              styles.primaryButtonText,
              isAchieved && styles.primaryButtonTextDone,
            ]}
          >
            학습완료
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={handleReviewPress}
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.secondaryButtonPressed,
          ]}
        >
          <Text style={styles.secondaryButtonText}>
            {isAchieved ? '다시 복습' : '복습하기'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function getStatusLabel(status: LearningStatus) {
  if (status === 'achieve') {
    return '어치브';
  }
  if (status === 'again') {
    return '어게인';
  }
  return '펜딩';
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.xxl,
  },
  container: {
    width: '100%',
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  example: {
    color: colors.textSecondary,
    fontSize: 17,
    lineHeight: 26,
    marginTop: spacing.sm,
  },
  exampleKo: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
    marginTop: spacing.xs,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  meaning: {
    color: colors.textStrong,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    marginTop: spacing.xl,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.base,
  },
  primaryButtonDone: {
    backgroundColor: colors.accentSoft,
  },
  primaryButtonPressed: {
    opacity: 0.86,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  primaryButtonTextDone: {
    color: colors.accentPressed,
  },
  metadata: {
    color: colors.textMuted,
    fontSize: 18,
    marginTop: spacing.xs,
  },
  note: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  secondaryButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.base,
  },
  secondaryButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  secondaryButtonText: {
    color: colors.textStrong,
    fontSize: 16,
    fontWeight: '700',
  },
  status: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  wordBlock: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: spacing.lg,
  },
  word: {
    color: colors.textPrimary,
    fontSize: 54,
    fontWeight: '800',
  },
});
