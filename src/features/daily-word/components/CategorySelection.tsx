import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { getCategoryBadgeTone, getCategoryLabel } from './categoryMeta';
import type { CategoryOption } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, Button } from '../../../shared/ui';

type CategorySelectionProps = {
  categoryOptions: CategoryOption[];
  onComplete: (categories: string[]) => void;
};

export function CategorySelection({
  categoryOptions,
  onComplete,
}: CategorySelectionProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const selectedCategorySet = useMemo(
    () => new Set(selectedCategories),
    [selectedCategories],
  );
  const canStart = selectedCategories.length > 0;
  const hasSelectedAll = selectedCategories.length === categoryOptions.length;

  const toggleCategory = (category: string) => {
    setSelectedCategories(currentCategories =>
      currentCategories.includes(category)
        ? currentCategories.filter(
            currentCategory => currentCategory !== category,
          )
        : [...currentCategories, category],
    );
  };

  const toggleAll = () => {
    setSelectedCategories(
      hasSelectedAll ? [] : categoryOptions.map(option => option.category),
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText color="textStrong" style={styles.title} variant="title">
          카테고리 선택
        </AppText>
        <AppText
          color="textSecondary"
          style={styles.description}
          variant="body"
        >
          오늘부터 볼 표현 카테고리를 골라주세요.
        </AppText>
      </View>

      <View style={styles.categoryGrid}>
        {categoryOptions.map(option => {
          const isSelected = selectedCategorySet.has(option.category);
          const tone = getCategoryBadgeTone(option.category);

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              key={option.category}
              onPress={() => toggleCategory(option.category)}
              style={({ pressed }) => [
                styles.categoryButton,
                isSelected
                  ? {
                      backgroundColor: tone.background,
                      borderColor: tone.text,
                    }
                  : styles.categoryButtonIdle,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.categoryTopRow}>
                <AppText
                  adjustsFontSizeToFit
                  minimumFontScale={0.82}
                  numberOfLines={1}
                  style={[
                    styles.categoryLabel,
                    isSelected
                      ? { color: tone.text }
                      : styles.categoryLabelIdle,
                  ]}
                  variant="bodyStrong"
                >
                  {getCategoryLabel(option.category)}
                </AppText>
                {isSelected ? (
                  <AppText style={[styles.checkMark, { color: tone.text }]}>
                    ✓
                  </AppText>
                ) : null}
              </View>
              <AppText
                style={[
                  styles.categoryCount,
                  isSelected ? { color: tone.text } : styles.categoryCountIdle,
                ]}
                variant="caption"
              >
                {option.count}개 표현
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Button
          icon={hasSelectedAll ? '−' : '+'}
          label={hasSelectedAll ? '전체 해제' : '전체 선택'}
          onPress={toggleAll}
          style={styles.actionButton}
          variant="secondary"
        />
        <Button
          disabled={!canStart}
          icon="✓"
          label="선택 완료"
          onPress={() => onComplete(selectedCategories)}
          style={styles.actionButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.lg,
  },
  categoryButton: {
    borderRadius: 8,
    borderWidth: 1,
    flexBasis: '47%',
    flexGrow: 1,
    justifyContent: 'space-between',
    minHeight: 82,
    padding: spacing.sm,
  },
  categoryButtonIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  categoryCount: {
    marginTop: spacing.xs,
  },
  categoryCountIdle: {
    color: colors.textMuted,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
  },
  categoryLabel: {
    flex: 1,
    lineHeight: 24,
  },
  categoryLabelIdle: {
    color: colors.textStrong,
  },
  categoryTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  checkMark: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
  },
  container: {
    width: '100%',
  },
  description: {
    lineHeight: 24,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  pressed: {
    opacity: 0.78,
  },
  title: {
    fontSize: 30,
    letterSpacing: 0,
    lineHeight: 38,
  },
});
