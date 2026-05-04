import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { getCategoryBadgeTone, getCategoryLabel } from './categoryMeta';
import type {
  AchievedWordGroup,
  CategoryOption,
  DailyWord,
} from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import {
  AppText,
  Button,
  CopyableText,
  Pill,
  SpeechButton,
} from '../../../shared/ui';

type ReviewTab = 'pending' | 'achieved';

type ReviewWordListProps = {
  achievedWordGroups: AchievedWordGroup[];
  achievedWords: DailyWord[];
  applicationSentences: Record<string, string>;
  inProgressWords: DailyWord[];
  onAddCategory: (category: string) => void;
  onCopyText: (text: string) => void;
  onMarkAchieved: (wordId: string) => void;
  onMoveToPending: (wordId: string) => void;
  onSpeakText: (text: string) => void;
  pendingCount: number;
  unselectedCategoryOptions: CategoryOption[];
};

export function ReviewWordList({
  achievedWordGroups,
  achievedWords,
  applicationSentences,
  inProgressWords,
  onAddCategory,
  onCopyText,
  onMarkAchieved,
  onMoveToPending,
  onSpeakText,
  pendingCount,
  unselectedCategoryOptions,
}: ReviewWordListProps) {
  const [activeTab, setActiveTab] = useState<ReviewTab>('pending');

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <AppText style={styles.title} variant="title">
          리뷰
        </AppText>
        <View style={styles.reviewTabs}>
          <ReviewTabButton
            count={inProgressWords.length}
            isActive={activeTab === 'pending'}
            label="대기중"
            onPress={() => setActiveTab('pending')}
          />
          <ReviewTabButton
            count={achievedWords.length}
            isActive={activeTab === 'achieved'}
            label="완료"
            onPress={() => setActiveTab('achieved')}
          />
        </View>
      </View>

      {activeTab === 'pending' ? (
        <PendingReview
          applicationSentences={applicationSentences}
          inProgressWords={inProgressWords}
          onAddCategory={onAddCategory}
          onCopyText={onCopyText}
          onMarkAchieved={onMarkAchieved}
          onSpeakText={onSpeakText}
          pendingCount={pendingCount}
          unselectedCategoryOptions={unselectedCategoryOptions}
        />
      ) : (
        <AchievedReview
          achievedWordGroups={achievedWordGroups}
          applicationSentences={applicationSentences}
          onCopyText={onCopyText}
          onMoveToPending={onMoveToPending}
          onSpeakText={onSpeakText}
        />
      )}
    </ScrollView>
  );
}

type ReviewTabButtonProps = {
  count: number;
  isActive: boolean;
  label: string;
  onPress: () => void;
};

function ReviewTabButton({
  count,
  isActive,
  label,
  onPress,
}: ReviewTabButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.reviewTab,
        isActive && styles.reviewTabActive,
        pressed && styles.pressed,
      ]}
    >
      <AppText
        color={isActive ? 'accentPressed' : 'textMuted'}
        numberOfLines={1}
        variant="button"
      >
        {label}({count})
      </AppText>
    </Pressable>
  );
}

type PendingReviewProps = {
  applicationSentences: Record<string, string>;
  inProgressWords: DailyWord[];
  onAddCategory: (category: string) => void;
  onCopyText: (text: string) => void;
  onMarkAchieved: (wordId: string) => void;
  onSpeakText: (text: string) => void;
  pendingCount: number;
  unselectedCategoryOptions: CategoryOption[];
};

function PendingReview({
  applicationSentences,
  inProgressWords,
  onAddCategory,
  onCopyText,
  onMarkAchieved,
  onSpeakText,
  pendingCount,
  unselectedCategoryOptions,
}: PendingReviewProps) {
  return (
    <View>
      <View style={styles.summaryStrip}>
        <SummaryStat label="대기중" value={inProgressWords.length} />
        <SummaryStat label="아직 안 본 표현" value={pendingCount} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText color="textStrong" variant="sectionTitle">
            대기중
          </AppText>
          <AppText color="textMuted" variant="label">
            {inProgressWords.length}
          </AppText>
        </View>

        {inProgressWords.length > 0 ? (
          <View style={styles.list}>
            {inProgressWords.map(word => (
              <WordListItem
                actionLabel="완료"
                applicationSentence={applicationSentences[word.id] ?? ''}
                key={word.id}
                onAction={() => onMarkAchieved(word.id)}
                onCopyText={onCopyText}
                onSpeakText={onSpeakText}
                statusLabel="대기중"
                word={word}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <AppText color="textMuted" variant="body">
              아직 대기중인 표현이 없어요.
            </AppText>
          </View>
        )}
      </View>

      {unselectedCategoryOptions.length > 0 ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText color="textStrong" variant="sectionTitle">
              카테고리 추가
            </AppText>
            <AppText color="textMuted" variant="label">
              {unselectedCategoryOptions.length}
            </AppText>
          </View>
          <View style={styles.categoryGrid}>
            {unselectedCategoryOptions.map(option => (
              <CategoryAddButton
                key={option.category}
                onPress={() => onAddCategory(option.category)}
                option={option}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

type AchievedReviewProps = {
  achievedWordGroups: AchievedWordGroup[];
  applicationSentences: Record<string, string>;
  onCopyText: (text: string) => void;
  onMoveToPending: (wordId: string) => void;
  onSpeakText: (text: string) => void;
};

function AchievedReview({
  achievedWordGroups,
  applicationSentences,
  onCopyText,
  onMoveToPending,
  onSpeakText,
}: AchievedReviewProps) {
  if (achievedWordGroups.length === 0) {
    return (
      <View style={styles.emptyState}>
        <AppText color="textMuted" variant="body">
          아직 완료한 표현이 없어요.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.groupList}>
      {achievedWordGroups.map(group => (
        <View key={group.date || 'missing-date'} style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText color="textStrong" variant="sectionTitle">
              {formatDateGroupTitle(group.date)}
            </AppText>
            <AppText color="textMuted" variant="label">
              {group.words.length}
            </AppText>
          </View>
          <View style={styles.list}>
            {group.words.map(word => (
              <WordListItem
                actionLabel="대기로"
                applicationSentence={applicationSentences[word.id] ?? ''}
                key={word.id}
                onAction={() => onMoveToPending(word.id)}
                onCopyText={onCopyText}
                onSpeakText={onSpeakText}
                statusLabel="완료"
                word={word}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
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

type CategoryAddButtonProps = {
  onPress: () => void;
  option: CategoryOption;
};

function CategoryAddButton({ onPress, option }: CategoryAddButtonProps) {
  const tone = getCategoryBadgeTone(option.category);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryButton,
        {
          backgroundColor: tone.background,
          borderColor: tone.text,
        },
        pressed && styles.pressed,
      ]}
    >
      <AppText
        adjustsFontSizeToFit
        minimumFontScale={0.84}
        numberOfLines={1}
        style={[styles.categoryLabel, { color: tone.text }]}
        variant="bodyStrong"
      >
        {getCategoryLabel(option.category)}
      </AppText>
      <AppText style={{ color: tone.text }} variant="caption">
        + {option.count}개
      </AppText>
    </Pressable>
  );
}

type WordListItemProps = {
  actionLabel: string;
  applicationSentence: string;
  onAction: () => void;
  onCopyText: (text: string) => void;
  onSpeakText: (text: string) => void;
  statusLabel: string;
  word: DailyWord;
};

function WordListItem({
  actionLabel,
  applicationSentence,
  onAction,
  onCopyText,
  onSpeakText,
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
          <SpeechButton
            accessibilityLabel={`${word.phrase} 발음 듣기`}
            onSpeakText={onSpeakText}
            size="small"
            text={word.phrase}
          />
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

function formatDateGroupTitle(dateKey: string) {
  const date = parseDateKey(dateKey);
  if (!date) {
    return '날짜 없음';
  }

  const weekdays = [
    '일요일',
    '월요일',
    '화요일',
    '수요일',
    '목요일',
    '금요일',
    '토요일',
  ];

  return `${date.getFullYear()}년 ${
    date.getMonth() + 1
  }월 ${date.getDate()}일 ${weekdays[date.getDay()]}`;
}

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
}

const styles = StyleSheet.create({
  applicationSentence: {
    borderLeftColor: colors.border,
    borderLeftWidth: 2,
    gap: spacing.xxs,
    marginTop: spacing.xs,
    paddingLeft: spacing.xs,
  },
  categoryButton: {
    borderRadius: 8,
    borderWidth: 1,
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 70,
    padding: spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  categoryLabel: {
    lineHeight: 24,
  },
  content: {
    paddingBottom: 96,
  },
  emptyState: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    marginTop: spacing.s,
    padding: spacing.base,
  },
  groupList: {
    marginTop: spacing.xs,
  },
  header: {
    gap: spacing.base,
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
  itemTitle: {
    flex: 1,
  },
  itemTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 30,
  },
  list: {
    marginTop: spacing.xs,
  },
  pressed: {
    opacity: 0.78,
  },
  reviewTab: {
    alignItems: 'center',
    borderRadius: 6,
    flex: 1,
    justifyContent: 'center',
    minHeight: 40,
  },
  reviewTabActive: {
    backgroundColor: colors.surface,
  },
  reviewTabs: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    flexDirection: 'row',
    gap: spacing.xxs,
    padding: spacing.xxs,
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
    letterSpacing: 0,
  },
});
