import { StyleSheet, View } from 'react-native';

import type { DailyWord, LearningStatus } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, Button, Pill, Surface } from '../../../shared/ui';

type DailyWordCardProps = {
  onMarkAchieved: () => void;
  onMoveToPending: () => void;
  onOpenReview: () => void;
  status: LearningStatus;
  word: DailyWord;
};

export function DailyWordCard({
  onMarkAchieved,
  onMoveToPending,
  onOpenReview,
  status,
  word,
}: DailyWordCardProps) {
  const isAchieved = status === 'achieve';
  const handleReviewPress = () => {
    onMoveToPending();
    onOpenReview();
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText color="textMuted" variant="label">
          TODAY'S PATTERN
        </AppText>
        <Pill label={getStatusLabel(status)} tone={getStatusTone(status)} />
      </View>
      <View style={styles.wordBlock}>
        <AppText
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          numberOfLines={1}
          style={styles.wordText}
          variant="display"
        >
          {word.phrase}
        </AppText>
        <View style={styles.metadataRow}>
          <Pill label={word.level} />
          <Pill label={word.category} />
        </View>
      </View>
      <AppText color="textStrong" style={styles.meaning} variant="sectionTitle">
        {word.meaningKo}
      </AppText>
      <Surface style={styles.exampleSurface} variant="muted">
        <AppText color="textPrimary" variant="bodyStrong">
          {word.example}
        </AppText>
        <AppText color="textMuted" style={styles.exampleKo} variant="body">
          {word.exampleKo}
        </AppText>
      </Surface>
      {word.note ? (
        <AppText color="textMuted" style={styles.note} variant="caption">
          {word.note}
        </AppText>
      ) : null}
      <View style={styles.actions}>
        <Button
          label="학습완료"
          onPress={onMarkAchieved}
          style={styles.actionButton}
          variant={isAchieved ? 'soft' : 'primary'}
        />
        <Button
          label={isAchieved ? '다시 학습' : '나중에 다시'}
          onPress={handleReviewPress}
          style={styles.actionButton}
          variant="secondary"
        />
      </View>
    </View>
  );
}

function getStatusLabel(status: LearningStatus) {
  if (status === 'achieve') {
    return '어치브';
  }
  if (status === 'again') {
    return '어게인';
  }
  return '펜딩';
}

function getStatusTone(status: LearningStatus) {
  if (status === 'pending') {
    return 'neutral';
  }
  return 'accent';
}

const styles = StyleSheet.create({
  actionButton: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.xxl,
  },
  container: {
    width: '100%',
  },
  exampleKo: {
    marginTop: spacing.xs,
  },
  exampleSurface: {
    marginTop: spacing.lg,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  meaning: {
    marginTop: spacing.xl,
  },
  metadataRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  note: {
    marginTop: spacing.sm,
  },
  wordBlock: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: spacing.lg,
  },
  wordText: {
    letterSpacing: 0,
  },
});
