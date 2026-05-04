import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClipboardStatic } from 'react-native';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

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
import { speakEnglish } from '../../../shared/native/englishSpeech';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

export function DailyWordScreen() {
  const insets = useSafeAreaInsets();
  const [activeView, setActiveView] = useState<DailyWordView>('today');
  const [copyToastMessage, setCopyToastMessage] = useState<string | null>(null);
  const copyToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
  const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';
  const bottomNavPadding = insets.bottom;
  const floatingActionBottom = bottomNavPadding + 68;
  const isTodayAchieved = todayStatus === 'achieve';
  const shouldShowTodayActions =
    !needsCategorySelection && activeView === 'today' && Boolean(todayWord);

  useEffect(() => {
    return () => {
      if (copyToastTimerRef.current) {
        clearTimeout(copyToastTimerRef.current);
      }
      if (saveToastTimerRef.current) {
        clearTimeout(saveToastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setCopyToastMessage(message);

    if (copyToastTimerRef.current) {
      clearTimeout(copyToastTimerRef.current);
    }

    copyToastTimerRef.current = setTimeout(() => {
      setCopyToastMessage(null);
      copyToastTimerRef.current = null;
    }, 1600);
  }, []);

  const handleCopyText = useCallback(
    (text: string) => {
      const trimmedText = text.trim();

      if (!trimmedText) {
        return;
      }

      writeToClipboard(trimmedText);
      showToast('클립보드에 복사했어요.');
    },
    [showToast],
  );

  const handleSpeakText = useCallback(
    async (text: string) => {
      try {
        await speakEnglish(text);
      } catch {
        showToast('발음을 재생할 수 없어요.');
      }
    },
    [showToast],
  );

  const handleApplicationSentenceChange = useCallback(
    (wordId: string, sentence: string) => {
      updateApplicationSentence(wordId, sentence);

      if (saveToastTimerRef.current) {
        clearTimeout(saveToastTimerRef.current);
      }

      saveToastTimerRef.current = setTimeout(() => {
        showToast('저장됨');
        saveToastTimerRef.current = null;
      }, 1400);
    },
    [showToast, updateApplicationSentence],
  );

  const handleAddCategory = useCallback(
    (category: string) => {
      updateSelectedCategories([...selectedCategories, category]);
    },
    [selectedCategories, updateSelectedCategories],
  );
  const handleTodaySecondaryPress = useCallback(() => {
    if (!todayWord) {
      return;
    }

    if (isTodayAchieved) {
      moveToPending(todayWord.id);
    }

    setActiveView('review');
  }, [isTodayAchieved, moveToPending, todayWord]);
  const handleTodayAchievedPress = useCallback(() => {
    if (!todayWord) {
      return;
    }

    markAchieved(todayWord.id, todayApplicationSentence);
  }, [markAchieved, todayApplicationSentence, todayWord]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={keyboardBehavior}
        style={styles.keyboardView}
      >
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
                keyboardShouldPersistTaps="handled"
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
                  keyboardDismissMode="interactive"
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <DailyWordCard
                    applicationSentence={todayApplicationSentence}
                    onApplicationSentenceChange={sentence =>
                      handleApplicationSentenceChange(todayWord.id, sentence)
                    }
                    onCopyText={handleCopyText}
                    onSpeakText={handleSpeakText}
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
                onSpeakText={handleSpeakText}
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
          {shouldShowTodayActions ? (
            <TodayActionBar
              bottomOffset={floatingActionBottom}
              isAchieved={isTodayAchieved}
              onMarkAchieved={handleTodayAchievedPress}
              onSecondaryPress={handleTodaySecondaryPress}
            />
          ) : null}
          {needsCategorySelection ? null : (
            <SegmentedControl
              activeView={activeView}
              onChange={setActiveView}
              style={[styles.bottomNav, { paddingBottom: bottomNavPadding }]}
            />
          )}
          {copyToastMessage ? (
            <View pointerEvents="none" style={styles.copyToast}>
              <AppText
                color="white"
                style={styles.copyToastText}
                variant="label"
              >
                {copyToastMessage}
              </AppText>
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type MyPageProps = {
  achievedCount: number;
  pendingCount: number;
  selectedCategories: string[];
  totalCount: number;
};

type TodayActionBarProps = {
  bottomOffset: number;
  isAchieved: boolean;
  onMarkAchieved: () => void;
  onSecondaryPress: () => void;
};

function TodayActionBar({
  bottomOffset,
  isAchieved,
  onMarkAchieved,
  onSecondaryPress,
}: TodayActionBarProps) {
  const primaryTextColor = isAchieved ? 'accentPressed' : 'white';

  return (
    <View
      pointerEvents="box-none"
      style={[styles.todayActionBar, { bottom: bottomOffset }]}
    >
      <Pressable
        accessibilityLabel="한번 더 볼래요"
        accessibilityRole="button"
        onPress={onSecondaryPress}
        style={({ pressed }) => [
          styles.floatingSecondaryAction,
          pressed && styles.floatingActionPressed,
        ]}
      >
        <AppText color="textSecondary" style={styles.floatingActionIcon}>
          ↻
        </AppText>
        <AppText
          color="textSecondary"
          style={styles.floatingActionText}
          variant="label"
        >
          한번 더
        </AppText>
      </Pressable>
      <Pressable
        accessibilityLabel="이해했어요"
        accessibilityRole="button"
        accessibilityState={{ disabled: isAchieved }}
        disabled={isAchieved}
        onPress={onMarkAchieved}
        style={({ pressed }) => [
          styles.floatingPrimaryAction,
          isAchieved && styles.floatingPrimaryActionDone,
          pressed && !isAchieved && styles.floatingActionPressed,
        ]}
      >
        <AppText color={primaryTextColor} style={styles.floatingActionIcon}>
          ✓
        </AppText>
        <AppText
          color={primaryTextColor}
          style={styles.floatingPrimaryText}
          variant="label"
        >
          이해했어요
        </AppText>
      </Pressable>
    </View>
  );
}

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
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    width: '100%',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingBottom: spacing.sm,
  },
  contentCentered: {
    justifyContent: 'center',
  },
  contentTop: {
    paddingTop: 0,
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
    paddingBottom: 96,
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
    bottom: 132,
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
    paddingBottom: 96,
    paddingTop: spacing.md,
  },
  todayContent: {
    paddingBottom: 92,
  },
  todayActionBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.s,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    zIndex: 8,
  },
  floatingActionIcon: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 20,
  },
  floatingActionPressed: {
    opacity: 0.76,
  },
  floatingActionText: {
    fontSize: 14,
    lineHeight: 19,
  },
  floatingPrimaryAction: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 999,
    elevation: 2,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 46,
    minWidth: 142,
    paddingHorizontal: spacing.base,
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 6,
      width: 0,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  floatingPrimaryActionDone: {
    backgroundColor: colors.accentSoft,
  },
  floatingPrimaryText: {
    fontSize: 15,
    lineHeight: 20,
  },
  floatingSecondaryAction: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 46,
    minWidth: 112,
    paddingHorizontal: spacing.sm,
  },
  bottomNav: {
    marginHorizontal: -spacing.md,
    paddingHorizontal: spacing.md,
  },
});
