import { StyleSheet, Text, View } from 'react-native';

import type { DailyWord } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';

type DailyWordCardProps = {
  word: DailyWord;
};

export function DailyWordCard({ word }: DailyWordCardProps) {
  return (
    <View>
      <Text style={styles.eyebrow}>ONE DAY, ONE WORD</Text>
      <View style={styles.wordBlock}>
        <Text style={styles.word}>{word.word}</Text>
        <Text style={styles.pronunciation}>{word.pronunciation}</Text>
      </View>
      <Text style={styles.meaning}>{word.meaning}</Text>
      <Text style={styles.example}>{word.example}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  wordBlock: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: spacing.lg,
  },
  word: {
    color: colors.textPrimary,
    fontSize: 48,
    fontWeight: '800',
  },
  pronunciation: {
    color: colors.textMuted,
    fontSize: 18,
    marginTop: spacing.xs,
  },
  meaning: {
    color: colors.textStrong,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    marginTop: spacing.xl,
  },
  example: {
    color: colors.textSecondary,
    fontSize: 17,
    lineHeight: 26,
    marginTop: spacing.sm,
  },
});
