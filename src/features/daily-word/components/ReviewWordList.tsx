import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { DailyWord } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';

type ReviewWordListProps = {
  memorizedWords: DailyWord[];
  onMarkMemorized: (wordId: string) => void;
  onRestoreToReview: (wordId: string) => void;
  reviewWords: DailyWord[];
};

export function ReviewWordList({
  memorizedWords,
  onMarkMemorized,
  onRestoreToReview,
  reviewWords,
}: ReviewWordListProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>REVIEW</Text>
        <Text style={styles.title}>가볍게 다시 보기</Text>
        <Text style={styles.description}>
          아직 외우지 않은 단어만 먼저 보여줍니다. 외운 단어도 언제든 다시
          복습으로 돌릴 수 있어요.
        </Text>
      </View>

      <View style={styles.summaryRow}>
        <SummaryPill label="복습" value={reviewWords.length} />
        <SummaryPill label="외움" value={memorizedWords.length} />
      </View>

      <WordSection
        actionLabel="외웠어요"
        emptyText="지금 복습할 단어가 없어요."
        onAction={onMarkMemorized}
        title="복습할 단어"
        words={reviewWords}
      />

      <WordSection
        actionLabel="다시 복습"
        emptyText="아직 외운 단어가 없어요."
        onAction={onRestoreToReview}
        title="외운 단어"
        words={memorizedWords}
      />
    </ScrollView>
  );
}

type SummaryPillProps = {
  label: string;
  value: number;
};

function SummaryPill({ label, value }: SummaryPillProps) {
  return (
    <View style={styles.summaryPill}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

type WordSectionProps = {
  actionLabel: string;
  emptyText: string;
  onAction: (wordId: string) => void;
  title: string;
  words: DailyWord[];
};

function WordSection({
  actionLabel,
  emptyText,
  onAction,
  title,
  words,
}: WordSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {words.length > 0 ? (
        words.map(word => (
          <WordListItem
            actionLabel={actionLabel}
            key={word.id}
            onAction={() => onAction(word.id)}
            word={word}
          />
        ))
      ) : (
        <Text style={styles.emptyText}>{emptyText}</Text>
      )}
    </View>
  );
}

type WordListItemProps = {
  actionLabel: string;
  onAction: () => void;
  word: DailyWord;
};

function WordListItem({ actionLabel, onAction, word }: WordListItemProps) {
  return (
    <View style={styles.item}>
      <View style={styles.itemText}>
        <Text numberOfLines={1} style={styles.itemWord}>
          {word.word}
        </Text>
        <Text numberOfLines={1} style={styles.itemPronunciation}>
          {word.pronunciation}
        </Text>
        <Text numberOfLines={2} style={styles.itemMeaning}>
          {word.meaning}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onAction}
        style={({ pressed }) => [
          styles.itemAction,
          pressed && styles.itemActionPressed,
        ]}
      >
        <Text style={styles.itemActionText}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxl,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    marginTop: spacing.xs,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    paddingVertical: spacing.base,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  header: {
    marginBottom: spacing.lg,
  },
  item: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.base,
    marginTop: spacing.s,
    padding: spacing.base,
  },
  itemAction: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 38,
    minWidth: 84,
    paddingHorizontal: spacing.s,
  },
  itemActionPressed: {
    opacity: 0.75,
  },
  itemActionText: {
    color: colors.accentPressed,
    fontSize: 14,
    fontWeight: '700',
  },
  itemMeaning: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.xxs,
  },
  itemPronunciation: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: spacing.xxs,
  },
  itemText: {
    flex: 1,
  },
  itemWord: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  section: {
    marginTop: spacing.xl,
  },
  sectionTitle: {
    color: colors.textStrong,
    fontSize: 18,
    fontWeight: '800',
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  summaryPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    flex: 1,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.s,
  },
  summaryValue: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: spacing.xxs,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
});
