import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  const {
    achievedWords,
    inProgressWords,
    isLoading,
    markAchieved,
    moveToPending,
    pendingCount,
    todayStatus,
    todayWord,
  } = useWordProgress();
  const shouldCenterContent = isLoading || !todayWord || activeView === 'today';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View
          style={[
            styles.content,
            shouldCenterContent ? styles.contentCentered : styles.contentTop,
          ]}
        >
          {isLoading || !todayWord ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.accent} />
              <AppText color="textMuted" variant="label">
                오늘의 표현을 고르는 중
              </AppText>
            </View>
          ) : activeView === 'today' ? (
            <DailyWordCard
              onMarkAchieved={() => markAchieved(todayWord.id)}
              onMoveToPending={() => moveToPending(todayWord.id)}
              onOpenReview={() => setActiveView('review')}
              status={todayStatus}
              word={todayWord}
            />
          ) : (
            <ReviewWordList
              achievedWords={achievedWords}
              inProgressWords={inProgressWords}
              onMarkAchieved={markAchieved}
              onMoveToPending={moveToPending}
              pendingCount={pendingCount}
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
    paddingBottom: spacing.lg,
  },
  contentCentered: {
    justifyContent: 'center',
  },
  contentTop: {
    paddingTop: spacing.xl,
  },
  loading: {
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
  },
});
