import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { getCategoryBadgeTone, getCategoryLabel } from './categoryMeta';
import type { CategoryOption } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText } from '../../../shared/ui';

type PendingReviewOverviewProps = {
  filteredCount: number;
  onAddCategory: (category: string) => void;
  onRemoveCategory: (category: string) => void;
  pendingCount: number;
  selectedCategoryOptions: CategoryOption[];
  unselectedCategoryOptions: CategoryOption[];
};

type CategoryAddButtonProps = {
  onPress: () => void;
  option: CategoryOption;
};

type SelectedCategoryButtonProps = {
  canRemove: boolean;
  onPress: () => void;
  option: CategoryOption;
};

export function PendingReviewOverview({
  filteredCount,
  onAddCategory,
  onRemoveCategory,
  pendingCount,
  selectedCategoryOptions,
  unselectedCategoryOptions,
}: PendingReviewOverviewProps) {
  const canRemoveCategory = selectedCategoryOptions.length > 1;

  return (
    <>
      <View style={styles.queueOverview}>
        <View style={styles.queueOverviewText}>
          <AppText color="textStrong" variant="sectionTitle">
            대기중 표현
          </AppText>
          <AppText color="textMuted" variant="caption">
            선택한 카테고리에서 무작위로 학습돼요.
          </AppText>
        </View>
        <View style={styles.queueCountPill}>
          <AppText style={styles.queueCountValue} variant="sectionTitle">
            {pendingCount}
          </AppText>
        </View>
      </View>

      <View style={styles.categoryPanel}>
        <View style={styles.categorySectionBlock}>
          <View style={styles.sectionHeader}>
            <View>
              <AppText color="textStrong" variant="sectionTitle">
                학습 중인 카테고리
              </AppText>
              <AppText color="textMuted" variant="caption">
                앞으로 학습에서 제외돼요. 완료 기록은 유지돼요.
              </AppText>
            </View>
            <AppText color="textMuted" variant="label">
              {selectedCategoryOptions.length}개
            </AppText>
          </View>

          <ScrollView
            contentContainerStyle={styles.categoryScroller}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {selectedCategoryOptions.map(option => (
              <SelectedCategoryButton
                canRemove={canRemoveCategory}
                key={option.category}
                onPress={() => onRemoveCategory(option.category)}
                option={option}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.categorySectionBlock}>
          <View style={styles.sectionHeader}>
            <View>
              <AppText color="textStrong" variant="sectionTitle">
                추가 가능한 카테고리
              </AppText>
              <AppText color="textMuted" variant="caption">
                누르면 대기 목록에 바로 추가돼요.
              </AppText>
            </View>
            <AppText color="textMuted" variant="label">
              {unselectedCategoryOptions.length}개
            </AppText>
          </View>

          {unselectedCategoryOptions.length > 0 ? (
            <ScrollView
              contentContainerStyle={styles.categoryAddScroller}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {unselectedCategoryOptions.map(option => (
                <CategoryAddButton
                  key={option.category}
                  onPress={() => onAddCategory(option.category)}
                  option={option}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.categoryCompleteNotice}>
              <AppText color="textMuted" variant="caption">
                모든 카테고리를 학습 중이에요.
              </AppText>
            </View>
          )}
        </View>
      </View>

      <View style={styles.listSection}>
        <View style={styles.listSectionHeader}>
          <View>
            <AppText color="textStrong" variant="sectionTitle">
              대기중
            </AppText>
            <AppText color="textMuted" variant="caption">
              아직 완료하지 않은 표현
            </AppText>
          </View>
          <View style={styles.sectionCountPill}>
            <AppText color="textSecondary" variant="label">
              {filteredCount}
            </AppText>
          </View>
        </View>
      </View>
    </>
  );
}

function SelectedCategoryButton({
  canRemove,
  onPress,
  option,
}: SelectedCategoryButtonProps) {
  const tone = getCategoryBadgeTone(option.category);

  return (
    <Pressable
      accessibilityHint={
        canRemove
          ? '앞으로 학습할 카테고리에서 제외합니다.'
          : '카테고리는 최소 1개가 필요합니다.'
      }
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.selectedCategoryButton,
        {
          backgroundColor: tone.background,
          borderColor: tone.text,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.selectedCategoryText}>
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
          {option.count}개 학습 중
        </AppText>
      </View>
      <View
        style={[
          styles.categoryRemoveIcon,
          !canRemove && styles.categoryRemoveIconDisabled,
        ]}
      >
        <AppText
          color="accentPressed"
          style={styles.categoryRemoveText}
          variant="caption"
        >
          학습 제외
        </AppText>
      </View>
    </Pressable>
  );
}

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

const styles = StyleSheet.create({
  categoryButton: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.xxs,
    minHeight: 58,
    minWidth: 118,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.s,
  },
  categoryPanel: {
    backgroundColor: colors.surface,
    borderColor: '#EDF0F3',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.base,
    marginTop: spacing.lg,
    padding: spacing.sm,
  },
  categoryAddScroller: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.s,
    paddingRight: spacing.md,
  },
  categoryCompleteNotice: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    marginTop: spacing.s,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.s,
  },
  categoryLabel: {
    lineHeight: 21,
  },
  categoryRemoveIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 999,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
  },
  categoryRemoveIconDisabled: {
    opacity: 0.45,
  },
  categoryRemoveText: {
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 15,
  },
  categoryScroller: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.s,
    paddingRight: spacing.md,
  },
  categorySectionBlock: {
    gap: spacing.xxs,
  },
  listSection: {
    marginTop: spacing.lg,
  },
  listSectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.78,
  },
  queueCountPill: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    justifyContent: 'center',
    minWidth: 48,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
  },
  queueCountValue: {
    color: colors.accentPressed,
    lineHeight: 24,
  },
  queueOverview: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#EDF0F3',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.base,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.s,
  },
  queueOverviewText: {
    flex: 1,
    gap: spacing.xxs,
    minWidth: 0,
  },
  sectionCountPill: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    minWidth: 34,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  selectedCategoryButton: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.s,
    minHeight: 60,
    minWidth: 188,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.s,
  },
  selectedCategoryText: {
    flex: 1,
    gap: spacing.xxs,
    minWidth: 0,
  },
});
