import { ScrollView, StyleSheet, View } from 'react-native';

import type { DailyWord } from '../model/DailyWord';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, Button, Surface } from '../../../shared/ui';

type ReviewWordListProps = {
  achievedWords: DailyWord[];
  inProgressWords: DailyWord[];
  onMarkAchieved: (wordId: string) => void;
  onMoveToPending: (wordId: string) => void;
  pendingCount: number;
};

export function ReviewWordList({
  achievedWords,
  inProgressWords,
  onMarkAchieved,
  onMoveToPending,
  pendingCount,
}: ReviewWordListProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <AppText color="textMuted" variant="label">
          REVIEW
        </AppText>
        <AppText style={styles.title} variant="title">
          다시 볼 표현
        </AppText>
      </View>

      <View style={styles.summaryRow}>
        <SummaryPill label="학습중" value={inProgressWords.length} />
        <SummaryPill label="어치브" value={achievedWords.length} />
        <SummaryPill label="펜딩" value={pendingCount} />
      </View>

      <WordSection
        actionLabel="학습완료"
        emptyText="아직 진행 중인 표현이 없어요."
        onAction={onMarkAchieved}
        title="학습중"
        words={inProgressWords}
      />

      <WordSection
        actionLabel="다시 학습"
        emptyText="아직 학습완료한 표현이 없어요."
        onAction={onMoveToPending}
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
    <Surface style={styles.summaryPill} variant="muted">
      <AppText variant="title">{value}</AppText>
      <AppText color="textMuted" variant="label">
        {label}
      </AppText>
    </Surface>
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
      <AppText color="textStrong" variant="sectionTitle">
        {title}
      </AppText>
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
        <AppText color="textMuted" style={styles.emptyText} variant="body">
          {emptyText}
        </AppText>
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
    <Surface style={styles.item}>
      <View style={styles.itemText}>
        <AppText numberOfLines={1} variant="sectionTitle">
          {word.phrase}
        </AppText>
        <AppText color="textMuted" numberOfLines={1} variant="caption">
          {word.level} · {word.category}
        </AppText>
        <AppText color="textSecondary" numberOfLines={2} variant="caption">
          {word.meaningKo}
        </AppText>
        <AppText
          color="textMuted"
          numberOfLines={1}
          style={styles.itemExample}
          variant="caption"
        >
          {word.example}
        </AppText>
      </View>
      <Button
        label={actionLabel}
        onPress={onAction}
        size="small"
        style={styles.itemAction}
        variant="soft"
      />
    </Surface>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxl,
  },
  emptyText: {
    paddingVertical: spacing.base,
  },
  header: {
    marginBottom: spacing.lg,
  },
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.base,
    marginTop: spacing.s,
  },
  itemAction: {
    flexShrink: 0,
  },
  itemExample: {
    marginTop: spacing.xxs,
  },
  itemText: {
    flex: 1,
    gap: spacing.xxs,
  },
  section: {
    marginTop: spacing.xl,
  },
  summaryPill: {
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.s,
  },
  title: {
    marginTop: spacing.xs,
  },
});
