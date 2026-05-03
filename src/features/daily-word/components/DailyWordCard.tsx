import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DailyWord } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';

type DailyWordCardProps = {
  isMemorized: boolean;
  onOpenReview: () => void;
  onToggleMemorized: () => void;
  word: DailyWord;
};

export function DailyWordCard({
  isMemorized,
  onOpenReview,
  onToggleMemorized,
  word,
}: DailyWordCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>TODAY'S WORD</Text>
        {isMemorized ? <Text style={styles.status}>Memorized</Text> : null}
      </View>
      <View style={styles.wordBlock}>
        <Text
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          numberOfLines={1}
          style={styles.word}
        >
          {word.word}
        </Text>
        <Text style={styles.pronunciation}>{word.pronunciation}</Text>
      </View>
      <Text style={styles.meaning}>{word.meaning}</Text>
      <Text style={styles.example}>{word.example}</Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onToggleMemorized}
          style={({ pressed }) => [
            styles.primaryButton,
            isMemorized && styles.primaryButtonDone,
            pressed && styles.primaryButtonPressed,
          ]}
        >
          <Text
            style={[
              styles.primaryButtonText,
              isMemorized && styles.primaryButtonTextDone,
            ]}
          >
            {isMemorized ? '외운 단어' : '외웠어요'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onOpenReview}
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.secondaryButtonPressed,
          ]}
        >
          <Text style={styles.secondaryButtonText}>복습하기</Text>
        </Pressable>
      </View>
    </View>
  );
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
  pronunciation: {
    color: colors.textMuted,
    fontSize: 18,
    marginTop: spacing.xs,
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
