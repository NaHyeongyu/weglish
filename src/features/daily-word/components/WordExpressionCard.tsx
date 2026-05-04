import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import type { DailyWord } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, CopyableText, SpeechButton } from '../../../shared/ui';

type WordExpressionCardProps = {
  onCopyText: (text: string) => void;
  onSpeakText: (text: string) => void;
  style?: StyleProp<ViewStyle>;
  word: DailyWord;
};

export function WordExpressionCard({
  onCopyText,
  onSpeakText,
  style,
  word,
}: WordExpressionCardProps) {
  return (
    <View style={[styles.expressionGroup, style]}>
      <View style={styles.heroCard}>
        <View style={styles.phraseRow}>
          <View style={styles.phraseTextWrap}>
            <CopyableText
              numberOfLines={2}
              onCopyText={onCopyText}
              style={styles.phrase}
              variant="title"
            >
              {word.phrase}
            </CopyableText>
          </View>
          <SpeechButton
            accessibilityLabel={`${word.phrase} 발음 듣기`}
            onSpeakText={onSpeakText}
            size="regular"
            text={word.phrase}
          />
        </View>
        <AppText color="textStrong" style={styles.meaning} variant="body">
          {word.meaningKo}
        </AppText>
      </View>

      <View style={styles.exampleCard}>
        <View style={styles.sectionHeader}>
          <SectionLabel label="Example" />
        </View>
        <View style={styles.exampleRow}>
          <View style={styles.exampleTextWrap}>
            <CopyableText
              color="textPrimary"
              onCopyText={onCopyText}
              style={styles.exampleText}
              variant="bodyStrong"
            >
              {word.example}
            </CopyableText>
          </View>
          <SpeechButton
            accessibilityLabel="예문 발음 듣기"
            onSpeakText={onSpeakText}
            size="small"
            text={word.example}
          />
        </View>
        <AppText color="textMuted" style={styles.exampleKo} variant="body">
          {word.exampleKo}
        </AppText>
      </View>
    </View>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <View style={styles.labelRow}>
      <View style={styles.labelDot} />
      <AppText style={styles.labelText} variant="label">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  exampleCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    padding: spacing.base,
  },
  exampleKo: {
    fontSize: 15,
    lineHeight: 22,
  },
  exampleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  exampleText: {
    lineHeight: 25,
  },
  exampleTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  expressionGroup: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 10,
      width: 0,
    },
    shadowOpacity: 0.08,
    shadowRadius: 22,
  },
  heroCard: {
    backgroundColor: colors.surface,
    gap: spacing.base,
    paddingBottom: spacing.base,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.lg,
  },
  labelDot: {
    backgroundColor: colors.accentPressed,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  labelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  labelText: {
    color: colors.accentPressed,
    lineHeight: 18,
  },
  meaning: {
    fontSize: 18,
    lineHeight: 27,
  },
  phrase: {
    fontSize: 29,
    lineHeight: 36,
  },
  phraseRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  phraseTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
