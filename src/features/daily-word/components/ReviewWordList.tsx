import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { DailyWord } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';

type ReviewWordListProps = {
  achievedWords: DailyWord[];
  againWords: DailyWord[];
  onMarkAchieved: (wordId: string) => void;
  onMarkAgain: (wordId: string) => void;
  pendingCount: number;
};

export function ReviewWordList({
  achievedWords,
  againWords,
  onMarkAchieved,
  onMarkAgain,
  pendingCount,
}: ReviewWordListProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>REVIEW</Text>
        <Text style={styles.title}>다시 볼 표현</Text>
      </View>

      <View style={styles.summaryRow}>
        <SummaryPill label="어게인" value={againWords.length} />
        <SummaryPill label="어치브" value={achievedWords.length} />
        <SummaryPill label="펜딩" value={pendingCount} />
      </View>

      <WordSection
        actionLabel="학습완료"
        emptyText="지금 복습할 표현이 없어요."
        onAction={onMarkAchieved}
        title="어게인"
        words={againWords}
      />

      <WordSection
        actionLabel="복습"
        emptyText="아직 학습완료한 표현이 없어요."
        onAction={onMarkAgain}
        title="어치브"
        words={achievedWords}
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
          {word.phrase}
        </Text>
        <Text numberOfLines={1} style={styles.itemPronunciation}>
          {word.level} · {word.category}
        </Text>
        <Text numberOfLines={2} style={styles.itemMeaning}>
          {word.meaningKo}
        </Text>
        <Text numberOfLines={1} style={styles.itemExample}>
          {word.example}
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
    minWidth: 96,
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
  itemExample: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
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
