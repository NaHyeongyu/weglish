import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClipboardStatic } from 'react-native';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategorySelection } from '../components/CategorySelection';
import { DailyWordCard } from '../components/DailyWordCard';
import {
  type DailyWordView,
  SegmentedControl,
} from '../components/SegmentedControl';
import { ReviewWordList } from '../components/ReviewWordList';
import { useWordProgress } from '../hooks/useWordProgress';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

export function DailyWordScreen() {
  const [activeView, setActiveView] = useState<DailyWordView>('today');
  const [copyToastMessage, setCopyToastMessage] = useState<string | null>(null);
  const copyToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    achievedWords,
    applicationSentences,
    categoryOptions,
    inProgressWords,
    isLoading,
    markAchieved,
    moveToPending,
    needsCategorySelection,
    pendingCount,
    todayApplicationSentence,
    todayDate,
    todayStatus,
    todayWord,
    updateApplicationSentence,
    updateSelectedCategories,
  } = useWordProgress();
  const shouldCenterContent =
    isLoading || (!needsCategorySelection && !todayWord);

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
          ) : !todayWord ? (
            <View style={styles.loading}>
              <AppText color="textMuted" variant="label">
                오늘의 표현을 찾지 못했어요.
              </AppText>
            </View>
          ) : activeView === 'today' ? (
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
          ) : (
            <ReviewWordList
              achievedWords={achievedWords}
              applicationSentences={applicationSentences}
              inProgressWords={inProgressWords}
              onCopyText={handleCopyText}
              onMarkAchieved={markAchieved}
              onMoveToPending={moveToPending}
              pendingCount={pendingCount}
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
