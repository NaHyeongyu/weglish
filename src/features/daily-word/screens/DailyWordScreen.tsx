import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClipboardStatic } from 'react-native';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { CategorySelection } from '../components/CategorySelection';
import { DailyWordCard } from '../components/DailyWordCard';
import { DailyWordLoadingState } from '../components/DailyWordLoadingState';
import { MyPage } from '../components/MyPage';
import {
  type DailyWordView,
  SegmentedControl,
} from '../components/SegmentedControl';
import { ReviewWordList } from '../components/ReviewWordList';
import { TodayActionBar } from '../components/TodayActionBar';
import { useWordProgress } from '../hooks/useWordProgress';
import type { DailyWord } from '../model/DailyWord';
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
  const todayCardProgress = useRef(new Animated.Value(1)).current;
  const isTodayCardTransitioningRef = useRef(false);
  const {
    achievedWordGroups,
    achievedWords,
    applicationSentences,
    categoryOptions,
    inProgressWords,
    isLoading,
    markAchieved,
    moveToPending,
    moveToPendingWithCategory,
    needsCategorySelection,
    pendingCount,
    selectedCategories,
    todayApplicationSentences,
    todayDate,
    todayStatus,
    todayWord,
    totalCount,
    unselectedCategoryOptions,
    updateApplicationSentences,
    updateSelectedCategories,
  } = useWordProgress();
  const shouldCenterContent =
    !isLoading &&
    !needsCategorySelection &&
    activeView === 'today' &&
    !todayWord;
  const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';
  const bottomNavPadding = insets.bottom;
  const floatingActionBottom = bottomNavPadding + 68;
  const isTodayAchieved = todayStatus === 'achieve';
  const shouldShowTodayActions =
    !needsCategorySelection && activeView === 'today' && Boolean(todayWord);
  const selectedCategoryOptions = useMemo(
    () =>
      categoryOptions.filter(option =>
        selectedCategories.includes(option.category),
      ),
    [categoryOptions, selectedCategories],
  );
  const todayCardAnimatedStyle = useMemo(
    () => ({
      opacity: todayCardProgress,
      transform: [
        {
          translateY: todayCardProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [10, 0],
          }),
        },
        {
          scale: todayCardProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.992, 1],
          }),
        },
      ],
    }),
    [todayCardProgress],
  );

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

  const handleApplicationSentencesChange = useCallback(
    (wordId: string, sentences: string[]) => {
      updateApplicationSentences(wordId, sentences);

      if (saveToastTimerRef.current) {
        clearTimeout(saveToastTimerRef.current);
      }

      saveToastTimerRef.current = setTimeout(() => {
        showToast('저장됨');
        saveToastTimerRef.current = null;
      }, 1400);
    },
    [showToast, updateApplicationSentences],
  );

  const handleAddCategory = useCallback(
    (category: string) => {
      updateSelectedCategories([...selectedCategories, category]);
    },
    [selectedCategories, updateSelectedCategories],
  );
  const handleRemoveCategory = useCallback(
    (category: string) => {
      if (selectedCategories.length <= 1) {
        showToast('카테고리는 최소 1개가 필요해요.');
        return;
      }

      updateSelectedCategories(
        selectedCategories.filter(
          selectedCategory => selectedCategory !== category,
        ),
      );
    },
    [selectedCategories, showToast, updateSelectedCategories],
  );
  const runTodayCardTransition = useCallback(
    (action: () => void) => {
      if (isTodayCardTransitioningRef.current) {
        return;
      }

      isTodayCardTransitioningRef.current = true;

      Animated.timing(todayCardProgress, {
        duration: 115,
        easing: Easing.out(Easing.quad),
        toValue: 0,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) {
          todayCardProgress.setValue(1);
          isTodayCardTransitioningRef.current = false;
          return;
        }

        action();

        requestAnimationFrame(() => {
          Animated.timing(todayCardProgress, {
            duration: 220,
            easing: Easing.out(Easing.cubic),
            toValue: 1,
            useNativeDriver: true,
          }).start(() => {
            isTodayCardTransitioningRef.current = false;
          });
        });
      });
    },
    [todayCardProgress],
  );
  const handleTodaySecondaryPress = useCallback(() => {
    if (!todayWord) {
      return;
    }

    runTodayCardTransition(() => {
      moveToPending(todayWord.id);
    });
  }, [moveToPending, runTodayCardTransition, todayWord]);
  const handleTodayAchievedPress = useCallback(() => {
    if (!todayWord) {
      return;
    }

    runTodayCardTransition(() => {
      markAchieved(todayWord.id, todayApplicationSentences);
    });
  }, [
    markAchieved,
    runTodayCardTransition,
    todayApplicationSentences,
    todayWord,
  ]);
  const handleReviewMoveToPending = useCallback(
    (word: DailyWord) => {
      const shouldRestoreCategory = !selectedCategories.includes(word.category);

      moveToPendingWithCategory(word.id);
      showToast(
        shouldRestoreCategory
          ? '카테고리도 다시 학습에 추가했어요.'
          : '다시 대기중에 넣었어요.',
      );
    },
    [moveToPendingWithCategory, selectedCategories, showToast],
  );
  const handleContentRequestPress = useCallback(() => {
    showToast('콘텐츠 추가 요청은 곧 연결할게요.');
  }, [showToast]);
  const handleDeveloperSupportPress = useCallback(() => {
    showToast('개발자 후원은 곧 연결할게요.');
  }, [showToast]);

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
              <ScrollView
                contentContainerStyle={styles.loadingContent}
                showsVerticalScrollIndicator={false}
              >
                <DailyWordLoadingState />
              </ScrollView>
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
                  <Animated.View style={todayCardAnimatedStyle}>
                    <DailyWordCard
                      applicationSentences={todayApplicationSentences}
                      onApplicationSentencesChange={sentences =>
                        handleApplicationSentencesChange(
                          todayWord.id,
                          sentences,
                        )
                      }
                      onCopyText={handleCopyText}
                      onSpeakText={handleSpeakText}
                      todayDate={todayDate}
                      word={todayWord}
                    />
                  </Animated.View>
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
                onMoveToPending={handleReviewMoveToPending}
                onRemoveCategory={handleRemoveCategory}
                onSpeakText={handleSpeakText}
                pendingCount={pendingCount}
                selectedCategoryOptions={selectedCategoryOptions}
                unselectedCategoryOptions={unselectedCategoryOptions}
              />
            ) : (
              <MyPage
                achievedCount={achievedWords.length}
                achievedWordGroups={achievedWordGroups}
                onContentRequestPress={handleContentRequestPress}
                onDeveloperSupportPress={handleDeveloperSupportPress}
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
          {isLoading || needsCategorySelection ? null : (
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
  loadingContent: {
    paddingBottom: 96,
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
  bottomNav: {
    marginHorizontal: -spacing.md,
    paddingHorizontal: spacing.md,
  },
});
