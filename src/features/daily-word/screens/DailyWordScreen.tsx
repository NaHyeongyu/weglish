import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DailyWordCard } from '../components/DailyWordCard';
import {
  type DailyWordView,
  SegmentedControl,
} from '../components/SegmentedControl';
import { ReviewWordList } from '../components/ReviewWordList';
import { previousWords, todayWord } from '../data/dailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';

export function DailyWordScreen() {
  const [activeView, setActiveView] = useState<DailyWordView>('today');
  const [memorizedWordIds, setMemorizedWordIds] = useState<Set<string>>(
    () => new Set(),
  );

  const reviewWords = useMemo(
    () => previousWords.filter(word => !memorizedWordIds.has(word.id)),
    [memorizedWordIds],
  );
  const memorizedWords = useMemo(
    () =>
      [todayWord, ...previousWords].filter(word =>
        memorizedWordIds.has(word.id),
      ),
    [memorizedWordIds],
  );
  const isTodayMemorized = memorizedWordIds.has(todayWord.id);

  const markMemorized = (wordId: string) => {
    setMemorizedWordIds(current => {
      const next = new Set(current);
      next.add(wordId);
      return next;
    });
  };

  const restoreToReview = (wordId: string) => {
    setMemorizedWordIds(current => {
      const next = new Set(current);
      next.delete(wordId);
      return next;
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.content}>
          {activeView === 'today' ? (
            <DailyWordCard
              isMemorized={isTodayMemorized}
              onOpenReview={() => setActiveView('review')}
              onToggleMemorized={() =>
                isTodayMemorized
                  ? restoreToReview(todayWord.id)
                  : markMemorized(todayWord.id)
              }
              word={todayWord}
            />
          ) : (
            <ReviewWordList
              memorizedWords={memorizedWords}
              onMarkMemorized={markMemorized}
              onRestoreToReview={restoreToReview}
              reviewWords={reviewWords}
            />
          )}
        </View>
        <SegmentedControl activeView={activeView} onChange={setActiveView} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.lg,
  },
});
