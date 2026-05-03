import { ScrollView, StyleSheet, View } from 'react-native';

import type { DailyWord } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, Button, CopyableText, Pill } from '../../../shared/ui';

type ReviewWordListProps = {
  achievedWords: DailyWord[];
  applicationSentences: Record<string, string>;
  inProgressWords: DailyWord[];
  onCopyText: (text: string) => void;
  onMarkAchieved: (wordId: string) => void;
  onMoveToPending: (wordId: string) => void;
  pendingCount: number;
};

export function ReviewWordList({
  achievedWords,
  applicationSentences,
  inProgressWords,
  onCopyText,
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

      <View style={styles.summaryStrip}>
        <SummaryStat label="복습중" value={inProgressWords.length} />
        <SummaryStat label="완료" value={achievedWords.length} />
        <SummaryStat label="대기" value={pendingCount} />
      </View>

      <WordSection
        actionLabel="완료"
        emptyText="아직 진행 중인 표현이 없어요."
        onAction={onMarkAchieved}
        onCopyText={onCopyText}
        applicationSentences={applicationSentences}
        statusLabel="복습중"
        title="복습중"
        words={inProgressWords}
      />

      <WordSection
        actionLabel="대기로"
        emptyText="아직 학습완료한 표현이 없어요."
        onAction={onMoveToPending}
        onCopyText={onCopyText}
        applicationSentences={applicationSentences}
        statusLabel="완료"
        title="완료"
        words={achievedWords}
      />
    </ScrollView>
  );
}

type SummaryStatProps = {
  label: string;
  value: number;
};

function SummaryStat({ label, value }: SummaryStatProps) {
  return (
    <View style={styles.summaryStat}>
      <AppText style={styles.summaryValue} variant="sectionTitle">
        {value}
      </AppText>
      <AppText color="textMuted" variant="label">
        {label}
      </AppText>
    </View>
  );
}

type WordSectionProps = {
  actionLabel: string;
  applicationSentences: Record<string, string>;
  emptyText: string;
  onAction: (wordId: string) => void;
  onCopyText: (text: string) => void;
  statusLabel: string;
  title: string;
  words: DailyWord[];
};

function WordSection({
  actionLabel,
  applicationSentences,
  emptyText,
  onAction,
  onCopyText,
  statusLabel,
  title,
  words,
}: WordSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <AppText color="textStrong" variant="sectionTitle">
          {title}
        </AppText>
        <AppText color="textMuted" variant="label">
          {words.length}
        </AppText>
      </View>
      {words.length > 0 ? (
        <View style={styles.list}>
          {words.map(word => (
            <WordListItem
              actionLabel={actionLabel}
              applicationSentence={applicationSentences[word.id] ?? ''}
              key={word.id}
              onAction={() => onAction(word.id)}
              onCopyText={onCopyText}
              statusLabel={statusLabel}
              word={word}
            />
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <AppText color="textMuted" variant="body">
            {emptyText}
          </AppText>
        </View>
      )}
    </View>
  );
}

type WordListItemProps = {
  actionLabel: string;
  applicationSentence: string;
  onAction: () => void;
  onCopyText: (text: string) => void;
  statusLabel: string;
  word: DailyWord;
};

function WordListItem({
  actionLabel,
  applicationSentence,
  onAction,
  onCopyText,
  statusLabel,
  word,
}: WordListItemProps) {
  return (
    <View style={styles.item}>
      <View style={styles.itemText}>
        <View style={styles.itemTitleRow}>
          <CopyableText
            numberOfLines={1}
            onCopyText={onCopyText}
            style={styles.itemTitle}
            variant="bodyStrong"
          >
            {word.phrase}
          </CopyableText>
          <Pill label={statusLabel} />
        </View>
        <AppText color="textSecondary" numberOfLines={2} variant="caption">
          {word.meaningKo}
        </AppText>
        {applicationSentence ? (
          <View style={styles.applicationSentence}>
            <AppText color="textMuted" variant="label">
              내 문장
            </AppText>
            <CopyableText
              color="textSecondary"
              numberOfLines={2}
              onCopyText={onCopyText}
              variant="caption"
            >
              {applicationSentence}
            </CopyableText>
          </View>
        ) : null}
      </View>
      <Button
        label={actionLabel}
        onPress={onAction}
        size="small"
        style={styles.itemAction}
        variant="soft"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxl,
  },
  emptyState: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    marginTop: spacing.s,
    padding: spacing.base,
  },
  header: {
    marginBottom: spacing.lg,
  },
  item: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.base,
    paddingVertical: spacing.base,
  },
  itemAction: {
    flexShrink: 0,
  },
  itemText: {
    flex: 1,
    gap: spacing.xxs,
  },
  applicationSentence: {
    borderLeftColor: colors.border,
    borderLeftWidth: 2,
    gap: spacing.xxs,
    marginTop: spacing.xs,
    paddingLeft: spacing.xs,
  },
  itemTitle: {
    flex: 1,
  },
  itemTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  list: {
    marginTop: spacing.xs,
  },
  section: {
    marginTop: spacing.xl,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryStat: {
    alignItems: 'flex-start',
    flex: 1,
    gap: spacing.xxs,
  },
  summaryStrip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    padding: spacing.base,
  },
  summaryValue: {
    lineHeight: 26,
  },
  title: {
    marginTop: spacing.xs,
  },
});
