import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClipboardStatic } from 'react-native';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategorySelection } from '../components/CategorySelection';
import {
  getCategoryBadgeTone,
  getCategoryLabel,
} from '../components/categoryMeta';
import { DailyWordCard } from '../components/DailyWordCard';
import {
  type DailyWordView,
  SegmentedControl,
} from '../components/SegmentedControl';
import { ReviewWordList } from '../components/ReviewWordList';
import { useWordProgress } from '../hooks/useWordProgress';
import type { CategoryOption } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

export function DailyWordScreen() {
  const [activeView, setActiveView] = useState<DailyWordView>('today');
  const [copyToastMessage, setCopyToastMessage] = useState<string | null>(null);
  const copyToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    achievedWordGroups,
    achievedWords,
    applicationSentences,
    categoryOptions,
    inProgressWords,
    isLoading,
    markAchieved,
    moveToPending,
    needsCategorySelection,
    pendingCount,
    selectedCategories,
    todayApplicationSentence,
    todayDate,
    todayStatus,
    todayWord,
    totalCount,
    unselectedCategoryOptions,
    updateApplicationSentence,
    updateSelectedCategories,
  } = useWordProgress();
  const shouldCenterContent =
    isLoading ||
    (!needsCategorySelection && activeView === 'today' && !todayWord);

  useEffect(() => {
    return () => {
      if (copyToastTimerRef.current) {
        clearTimeout(copyToastTimerRef.current);
      }
    };
  }, []);

  const handleCopyText = useCallback((text: string) => {
    const trimmedText = text.trim();

    if (!trimmedText) {
      return;
    }

    writeToClipboard(trimmedText);
    setCopyToastMessage('클립보드에 복사했어요.');

    if (copyToastTimerRef.current) {
      clearTimeout(copyToastTimerRef.current);
    }

    copyToastTimerRef.current = setTimeout(() => {
      setCopyToastMessage(null);
      copyToastTimerRef.current = null;
    }, 1600);
  }, []);

  const handleAddCategory = useCallback(
    (category: string) => {
      updateSelectedCategories([...selectedCategories, category]);
    },
    [selectedCategories, updateSelectedCategories],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View
          style={[
            styles.content,
            shouldCenterContent ? styles.contentCentered : styles.contentTop,
          ]}
        >
          {isLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.accent} />
              <AppText color="textMuted" variant="label">
                오늘의 표현을 고르는 중
              </AppText>
            </View>
          ) : needsCategorySelection ? (
            <ScrollView
              contentContainerStyle={styles.selectionContent}
              showsVerticalScrollIndicator={false}
            >
              <CategorySelection
                categoryOptions={categoryOptions}
                onComplete={categories => {
                  updateSelectedCategories(categories);
                  setActiveView('today');
                }}
              />
            </ScrollView>
          ) : activeView === 'today' ? (
            !todayWord ? (
              <View style={styles.loading}>
                <AppText color="textMuted" variant="label">
                  오늘의 표현을 찾지 못했어요.
                </AppText>
              </View>
            ) : (
              <ScrollView
                contentContainerStyle={styles.todayContent}
                showsVerticalScrollIndicator={false}
              >
                <DailyWordCard
                  applicationSentence={todayApplicationSentence}
                  onApplicationSentenceChange={sentence =>
                    updateApplicationSentence(todayWord.id, sentence)
                  }
                  onCopyText={handleCopyText}
                  onMarkAchieved={() =>
                    markAchieved(todayWord.id, todayApplicationSentence)
                  }
                  onMoveToPending={() => moveToPending(todayWord.id)}
                  onOpenReview={() => setActiveView('review')}
                  status={todayStatus}
                  todayDate={todayDate}
                  word={todayWord}
                />
              </ScrollView>
            )
          ) : activeView === 'review' ? (
            <ReviewWordList
              achievedWordGroups={achievedWordGroups}
              achievedWords={achievedWords}
              applicationSentences={applicationSentences}
              inProgressWords={inProgressWords}
              onAddCategory={handleAddCategory}
              onCopyText={handleCopyText}
              onMarkAchieved={markAchieved}
              onMoveToPending={moveToPending}
              pendingCount={pendingCount}
              unselectedCategoryOptions={unselectedCategoryOptions}
            />
          ) : (
            <MyPage
              achievedCount={achievedWords.length}
              pendingCount={pendingCount}
              selectedCategories={selectedCategories}
              totalCount={totalCount}
            />
          )}
        </View>
        {needsCategorySelection ? null : (
          <SegmentedControl activeView={activeView} onChange={setActiveView} />
        )}
        {copyToastMessage ? (
          <View pointerEvents="none" style={styles.copyToast}>
            <AppText color="white" style={styles.copyToastText} variant="label">
              {copyToastMessage}
            </AppText>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

type MyPageProps = {
  achievedCount: number;
  pendingCount: number;
  selectedCategories: string[];
  totalCount: number;
};

function MyPage({
  achievedCount,
  pendingCount,
  selectedCategories,
  totalCount,
}: MyPageProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.myPageContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.myPageHeader}>
        <AppText style={styles.myPageTitle} variant="title">
          마이페이지
        </AppText>
      </View>

      <View style={styles.myPageSummary}>
        <MyPageStat label="학습 범위" value={totalCount} />
        <MyPageStat label="완료" value={achievedCount} />
        <MyPageStat label="대기" value={pendingCount} />
      </View>

      <View style={styles.myPageSection}>
        <AppText color="textStrong" variant="sectionTitle">
          선택한 카테고리
        </AppText>
        <View style={styles.myPageCategoryGrid}>
          {selectedCategories.map(category => (
            <SelectedCategoryPill category={category} key={category} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

type MyPageStatProps = {
  label: string;
  value: number;
};

function MyPageStat({ label, value }: MyPageStatProps) {
  return (
    <View style={styles.myPageStat}>
      <AppText style={styles.myPageStatValue} variant="sectionTitle">
        {value}
      </AppText>
      <AppText color="textMuted" variant="label">
        {label}
      </AppText>
    </View>
  );
}

function SelectedCategoryPill({ category }: Pick<CategoryOption, 'category'>) {
  const tone = getCategoryBadgeTone(category);

  return (
    <View
      style={[styles.selectedCategory, { backgroundColor: tone.background }]}
    >
      <AppText
        adjustsFontSizeToFit
        minimumFontScale={0.84}
        numberOfLines={1}
        style={{ color: tone.text }}
        variant="label"
      >
        {getCategoryLabel(category)}
      </AppText>
    </View>
  );
}

function writeToClipboard(text: string) {
  const { Clipboard } = require('react-native') as {
    Clipboard: ClipboardStatic;
  };

  Clipboard.setString(text);
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: 520,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    width: '100%',
  },
  content: {
    flex: 1,
    paddingBottom: spacing.lg,
  },
  contentCentered: {
    justifyContent: 'center',
  },
  contentTop: {
    paddingTop: spacing.md,
  },
  loading: {
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  myPageCategoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  myPageContent: {
    paddingBottom: 140,
  },
  myPageHeader: {
    marginBottom: spacing.lg,
  },
  myPageSection: {
    marginTop: spacing.xl,
  },
  myPageStat: {
    flex: 1,
    gap: spacing.xxs,
  },
  myPageStatValue: {
    lineHeight: 26,
  },
  myPageSummary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    padding: spacing.base,
  },
  myPageTitle: {
    letterSpacing: 0,
  },
  selectedCategory: {
    borderRadius: 6,
    maxWidth: '100%',
    minHeight: 30,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
  },
  copyToast: {
    alignSelf: 'center',
    backgroundColor: colors.gray900,
    borderRadius: 999,
    bottom: 92,
    maxWidth: '92%',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.s,
    position: 'absolute',
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 6,
      width: 0,
    },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    zIndex: 10,
  },
  copyToastText: {
    lineHeight: 18,
    textAlign: 'center',
  },
  selectionContent: {
    paddingBottom: 140,
    paddingTop: spacing.md,
  },
  todayContent: {
    paddingBottom: 140,
  },
});
