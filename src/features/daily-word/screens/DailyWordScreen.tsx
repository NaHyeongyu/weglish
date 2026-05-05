import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClipboardStatic } from 'react-native';
import {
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
import { DailyWordLoadingState } from '../components/DailyWordLoadingState';
import {
  type DailyWordView,
  SegmentedControl,
} from '../components/SegmentedControl';
import { ReviewWordList } from '../components/ReviewWordList';
import { useWordProgress } from '../hooks/useWordProgress';
import type { AchievedWordGroup, CategoryOption } from '../model/DailyWord';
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
  const handleTodaySecondaryPress = useCallback(() => {
    if (!todayWord) {
      return;
    }

    moveToPending(todayWord.id);
  }, [moveToPending, todayWord]);
  const handleTodayAchievedPress = useCallback(() => {
    if (!todayWord) {
      return;
    }

    markAchieved(todayWord.id, todayApplicationSentences);
  }, [markAchieved, todayApplicationSentences, todayWord]);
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
                  <DailyWordCard
                    applicationSentences={todayApplicationSentences}
                    onApplicationSentencesChange={sentences =>
                      handleApplicationSentencesChange(todayWord.id, sentences)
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
                onMoveToPending={moveToPending}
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

type MyPageProps = {
  achievedCount: number;
  achievedWordGroups: AchievedWordGroup[];
  onContentRequestPress: () => void;
  onDeveloperSupportPress: () => void;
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
  achievedWordGroups,
  onContentRequestPress,
  onDeveloperSupportPress,
  pendingCount,
  selectedCategories,
  totalCount,
}: MyPageProps) {
  const activityWeeks = useMemo(
    () => buildActivityWeeks(achievedWordGroups),
    [achievedWordGroups],
  );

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

      <View style={styles.myPageCompletionCard}>
        <View>
          <AppText color="textMuted" variant="label">
            학습 완료
          </AppText>
          <View style={styles.completionCountRow}>
            <AppText style={styles.completionCount}>{achievedCount}</AppText>
            <AppText color="textSecondary" style={styles.completionUnit}>
              개
            </AppText>
          </View>
        </View>
      </View>

      <LearningGrass activityWeeks={activityWeeks} />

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

      <View style={styles.myPageSection}>
        <AppText color="textStrong" variant="sectionTitle">
          더 보기
        </AppText>
        <View style={styles.myPageActionList}>
          <MyPageActionButton
            description="필요한 표현이나 카테고리를 알려주세요."
            icon="+"
            label="콘텐츠 추가 요청"
            onPress={onContentRequestPress}
          />
          <MyPageActionButton
            description="앱을 계속 다듬는 데 힘이 됩니다."
            icon="♡"
            label="개발자 후원"
            onPress={onDeveloperSupportPress}
          />
        </View>
      </View>
    </ScrollView>
  );
}

type ActivityDay = {
  count: number;
  dateKey: string;
  isFuture: boolean;
  isToday: boolean;
};

type ActivityWeek = {
  days: ActivityDay[];
  key: string;
  monthLabel: string;
};

type LearningGrassProps = {
  activityWeeks: ActivityWeek[];
};

function LearningGrass({ activityWeeks }: LearningGrassProps) {
  const [selectedDay, setSelectedDay] = useState<ActivityDay | null>(null);

  return (
    <View style={styles.grassCard}>
      <View style={styles.grassHeader}>
        <AppText color="textStrong" variant="sectionTitle">
          학습기록
        </AppText>
        <View style={styles.grassLegend}>
          <AppText color="textMuted" variant="caption">
            적음
          </AppText>
          {[0, 1, 2, 4].map(count => (
            <View
              key={count}
              style={[
                styles.grassLegendCell,
                { backgroundColor: getActivityColor(count, false) },
              ]}
            />
          ))}
          <AppText color="textMuted" variant="caption">
            많음
          </AppText>
        </View>
      </View>
      <View style={styles.grassMonthRow}>
        {activityWeeks.map(week => (
          <AppText
            color="textMuted"
            key={week.key}
            numberOfLines={1}
            style={styles.grassMonthLabel}
            variant="caption"
          >
            {week.monthLabel}
          </AppText>
        ))}
      </View>
      <View style={styles.grassGrid}>
        {activityWeeks.map((week, weekIndex) => (
          <View
            key={week.key}
            style={[
              styles.grassWeek,
              week.days.some(day => day.dateKey === selectedDay?.dateKey) &&
                styles.grassWeekSelected,
            ]}
          >
            {week.days.map((day, dayIndex) => {
              const isSelected = selectedDay?.dateKey === day.dateKey;
              const tooltipHorizontalStyle = getGrassTooltipHorizontalStyle(
                activityWeeks.length,
                weekIndex,
              );
              const tooltipVerticalStyle =
                dayIndex <= 1
                  ? styles.grassTooltipBelow
                  : styles.grassTooltipAbove;
              const tooltipTailVerticalStyle =
                dayIndex <= 1
                  ? styles.grassTooltipTailTop
                  : styles.grassTooltipTailBottom;

              return (
                <Pressable
                  accessibilityLabel={`${formatActivityDateLabel(
                    day.dateKey,
                  )} ${day.count}개 완료`}
                  accessibilityRole="button"
                  hitSlop={8}
                  key={day.dateKey}
                  onPress={() => setSelectedDay(day)}
                  style={[
                    styles.grassCellButton,
                    isSelected && styles.grassCellButtonSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.grassCell,
                      {
                        backgroundColor: getActivityColor(
                          day.count,
                          day.isFuture,
                        ),
                      },
                      day.isToday && styles.grassCellToday,
                      isSelected && styles.grassCellSelected,
                    ]}
                  />
                  {isSelected ? (
                    <View
                      pointerEvents="none"
                      style={[
                        styles.grassTooltip,
                        tooltipHorizontalStyle,
                        tooltipVerticalStyle,
                      ]}
                    >
                      <AppText
                        color="white"
                        numberOfLines={1}
                        style={styles.grassTooltipDate}
                        variant="caption"
                      >
                        {formatActivityDateLabel(day.dateKey)}
                      </AppText>
                      <AppText
                        color="white"
                        style={styles.grassTooltipCount}
                        variant="caption"
                      >
                        {day.count}개 완료
                      </AppText>
                      <View
                        style={[
                          styles.grassTooltipTail,
                          getGrassTooltipTailHorizontalStyle(
                            activityWeeks.length,
                            weekIndex,
                          ),
                          tooltipTailVerticalStyle,
                        ]}
                      />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      {selectedDay ? null : (
        <View style={styles.grassSelectedInfo}>
          <View style={styles.grassSelectedDotEmpty} />
          <AppText color="textMuted" style={styles.grassSelectedText}>
            칸을 누르면 날짜별 완료 수를 볼 수 있어요.
          </AppText>
        </View>
      )}
    </View>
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

type MyPageActionButtonProps = {
  description: string;
  icon: string;
  label: string;
  onPress: () => void;
};

function MyPageActionButton({
  description,
  icon,
  label,
  onPress,
}: MyPageActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.myPageActionButton,
        pressed && styles.floatingActionPressed,
      ]}
    >
      <View style={styles.myPageActionIcon}>
        <AppText color="accentPressed" style={styles.myPageActionIconText}>
          {icon}
        </AppText>
      </View>
      <View style={styles.myPageActionText}>
        <AppText color="textPrimary" variant="bodyStrong">
          {label}
        </AppText>
        <AppText color="textMuted" variant="caption">
          {description}
        </AppText>
      </View>
      <View style={styles.myPageActionChevron} />
    </Pressable>
  );
}

function buildActivityWeeks(groups: AchievedWordGroup[]): ActivityWeek[] {
  const countsByDate = groups.reduce<Record<string, number>>(
    (counts, group) => {
      counts[group.date] = (counts[group.date] ?? 0) + group.words.length;
      return counts;
    },
    {},
  );
  const today = startOfDay(new Date());
  const startDate = addDays(startOfWeek(today), -77);

  return Array.from({ length: 12 }, (_, weekIndex) => {
    const weekStart = addDays(startDate, weekIndex * 7);
    const days = Array.from({ length: 7 }, (_day, dayIndex) => {
      const date = addDays(weekStart, dayIndex);
      const dateKey = getDateKey(date);

      return {
        count: countsByDate[dateKey] ?? 0,
        dateKey,
        isFuture: date.getTime() > today.getTime(),
        isToday: dateKey === getDateKey(today),
      };
    });

    return {
      key: getDateKey(weekStart),
      days,
      monthLabel: getWeekMonthLabel(days, weekIndex),
    };
  });
}

function getActivityColor(count: number, isFuture: boolean) {
  if (isFuture) {
    return '#EEF1F4';
  }

  if (count >= 4) {
    return '#1F7A3F';
  }

  if (count >= 3) {
    return '#35A85C';
  }

  if (count >= 2) {
    return '#72C98D';
  }

  if (count >= 1) {
    return '#B7E3C4';
  }

  return colors.gray100;
}

function getGrassTooltipHorizontalStyle(totalWeeks: number, weekIndex: number) {
  if (weekIndex <= 1) {
    return styles.grassTooltipStart;
  }

  if (weekIndex >= totalWeeks - 2) {
    return styles.grassTooltipEnd;
  }

  return styles.grassTooltipCenter;
}

function getGrassTooltipTailHorizontalStyle(
  totalWeeks: number,
  weekIndex: number,
) {
  if (weekIndex <= 1) {
    return styles.grassTooltipTailStart;
  }

  if (weekIndex >= totalWeeks - 2) {
    return styles.grassTooltipTailEnd;
  }

  return styles.grassTooltipTailCenter;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeek(date: Date) {
  return addDays(date, -date.getDay());
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(date.getDate() + days);
  return nextDate;
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getWeekMonthLabel(days: ActivityDay[], weekIndex: number) {
  const firstDayOfMonth = days.find(day => {
    const date = parseDateKey(day.dateKey);
    return date?.getDate() === 1;
  });

  if (firstDayOfMonth) {
    return formatMonthLabel(firstDayOfMonth.dateKey);
  }

  if (weekIndex === 0) {
    return formatMonthLabel(days[0].dateKey);
  }

  return '';
}

function formatMonthLabel(dateKey: string) {
  const date = parseDateKey(dateKey);

  if (!date) {
    return '';
  }

  return `${date.getMonth() + 1}월`;
}

function formatActivityDateLabel(dateKey: string) {
  const [year, month, day] = dateKey.split('-');
  return `${Number(year)}년 ${Number(month)}월 ${Number(day)}일`;
}

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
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
  completionCount: {
    color: colors.textPrimary,
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 48,
  },
  completionCountRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacing.xxs,
    marginTop: spacing.xs,
  },
  completionUnit: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 25,
    paddingBottom: 5,
  },
  loading: {
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  loadingContent: {
    paddingBottom: 96,
  },
  myPageCategoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  myPageActionButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 74,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  myPageActionChevron: {
    borderRightColor: colors.textMuted,
    borderRightWidth: 2,
    borderTopColor: colors.textMuted,
    borderTopWidth: 2,
    height: 9,
    marginRight: spacing.xxs,
    transform: [{ rotate: '45deg' }],
    width: 9,
  },
  myPageActionIcon: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  myPageActionIconText: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 20,
  },
  myPageActionList: {
    gap: spacing.xs,
    marginTop: spacing.s,
  },
  myPageActionText: {
    flex: 1,
    gap: spacing.xxs,
    minWidth: 0,
  },
  myPageContent: {
    paddingBottom: 96,
  },
  myPageHeader: {
    marginBottom: spacing.lg,
  },
  myPageCompletionCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    padding: spacing.base,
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
  grassCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.base,
    marginBottom: spacing.sm,
    padding: spacing.base,
  },
  grassCellButton: {
    height: 12,
    position: 'relative',
    width: 12,
    zIndex: 1,
  },
  grassCellButtonSelected: {
    zIndex: 30,
  },
  grassCell: {
    borderRadius: 3,
    height: 12,
    width: 12,
  },
  grassCellToday: {
    borderColor: colors.accentPressed,
    borderWidth: 1.5,
  },
  grassCellSelected: {
    borderColor: colors.gray900,
    borderWidth: 1.5,
  },
  grassGrid: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'space-between',
  },
  grassHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  grassLegend: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  grassLegendCell: {
    borderRadius: 3,
    height: 10,
    width: 10,
  },
  grassMonthLabel: {
    fontSize: 10,
    height: 14,
    lineHeight: 14,
    overflow: 'visible',
    width: 12,
  },
  grassMonthRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'space-between',
    marginBottom: -spacing.xs,
  },
  grassSelectedDotEmpty: {
    backgroundColor: colors.gray200,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  grassSelectedInfo: {
    alignItems: 'center',
    backgroundColor: colors.gray50,
    borderRadius: 8,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 36,
    paddingHorizontal: spacing.sm,
  },
  grassSelectedText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  grassTooltip: {
    backgroundColor: colors.gray900,
    borderRadius: 8,
    elevation: 3,
    minWidth: 118,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    position: 'absolute',
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 6,
      width: 0,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    zIndex: 40,
  },
  grassTooltipAbove: {
    bottom: 20,
  },
  grassTooltipBelow: {
    top: 20,
  },
  grassTooltipCenter: {
    left: -53,
  },
  grassTooltipCount: {
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 17,
  },
  grassTooltipDate: {
    fontSize: 11,
    lineHeight: 16,
  },
  grassTooltipEnd: {
    right: -2,
  },
  grassTooltipStart: {
    left: -2,
  },
  grassTooltipTail: {
    backgroundColor: colors.gray900,
    height: 8,
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
    width: 8,
  },
  grassTooltipTailBottom: {
    bottom: -4,
  },
  grassTooltipTailCenter: {
    left: 55,
  },
  grassTooltipTailEnd: {
    right: 4,
  },
  grassTooltipTailStart: {
    left: 4,
  },
  grassTooltipTailTop: {
    top: -4,
  },
  grassWeek: {
    gap: 5,
  },
  grassWeekSelected: {
    zIndex: 20,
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
