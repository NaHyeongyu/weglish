import type { ReactElement } from 'react';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { CommonHeader } from './CommonHeader';
import { buildWhenAndHowText } from './DailyWordCard';
import { WordExpressionCard } from './WordExpressionCard';
import { WordTipCard } from './WordTipCard';
import { getCategoryBadgeTone, getCategoryLabel } from './categoryMeta';
import type {
  AchievedWordGroup,
  CategoryOption,
  DailyWord,
} from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, Button, CopyableText } from '../../../shared/ui';

type ReviewTab = 'pending' | 'achieved';

type ReviewDetail = {
  mode: ReviewTab;
  word: DailyWord;
};

type AchievedWordSection = {
  data: DailyWord[];
  date: string;
  title: string;
};

type ReviewWordListProps = {
  achievedWordGroups: AchievedWordGroup[];
  achievedWords: DailyWord[];
  applicationSentences: Record<string, string[]>;
  inProgressWords: DailyWord[];
  onAddCategory: (category: string) => void;
  onCopyText: (text: string) => void;
  onMoveToPending: (wordId: string) => void;
  onRemoveCategory: (category: string) => void;
  onSpeakText: (text: string) => void;
  pendingCount: number;
  selectedCategoryOptions: CategoryOption[];
  unselectedCategoryOptions: CategoryOption[];
};

export function ReviewWordList({
  achievedWordGroups,
  achievedWords,
  applicationSentences,
  inProgressWords,
  onAddCategory,
  onCopyText,
  onMoveToPending,
  onRemoveCategory,
  onSpeakText,
  pendingCount,
  selectedCategoryOptions,
  unselectedCategoryOptions,
}: ReviewWordListProps) {
  const [activeTab, setActiveTab] = useState<ReviewTab>('pending');
  const [detail, setDetail] = useState<ReviewDetail | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const achievedDateByWordId = useMemo(
    () => buildAchievedDateByWordId(achievedWordGroups),
    [achievedWordGroups],
  );
  const filteredInProgressWords = useMemo(
    () => filterWords(inProgressWords, searchQuery),
    [inProgressWords, searchQuery],
  );
  const filteredAchievedWordGroups = useMemo(
    () => filterAchievedWordGroups(achievedWordGroups, searchQuery),
    [achievedWordGroups, searchQuery],
  );
  const achievedSections = useMemo(
    () =>
      filteredAchievedWordGroups.map(group => ({
        data: group.words,
        date: group.date,
        title: formatDateGroupTitle(group.date),
      })),
    [filteredAchievedWordGroups],
  );
  const hasSearchQuery = searchQuery.trim().length > 0;
  const reviewHeader = (
    <ReviewHeader
      achievedCount={achievedWords.length}
      activeTab={activeTab}
      onClearSearch={() => setSearchQuery('')}
      onSearchChange={setSearchQuery}
      onTabChange={setActiveTab}
      pendingCount={inProgressWords.length}
      searchQuery={searchQuery}
    />
  );

  if (detail) {
    return (
      <ScrollView
        contentContainerStyle={styles.detailContent}
        showsVerticalScrollIndicator={false}
      >
        <ReviewWordDetail
          applicationSentences={applicationSentences[detail.word.id] ?? []}
          completedDate={achievedDateByWordId[detail.word.id] ?? ''}
          mode={detail.mode}
          onBack={() => setDetail(null)}
          onCopyText={onCopyText}
          onMoveToPending={() => {
            onMoveToPending(detail.word.id);
            setActiveTab('pending');
            setDetail(null);
          }}
          onSpeakText={onSpeakText}
          word={detail.word}
        />
      </ScrollView>
    );
  }

  return activeTab === 'pending' ? (
    <PendingReview
      hasSearchQuery={hasSearchQuery}
      inProgressWords={filteredInProgressWords}
      listHeader={reviewHeader}
      onAddCategory={onAddCategory}
      onRemoveCategory={onRemoveCategory}
      onSelectWord={word => setDetail({ mode: 'pending', word })}
      pendingCount={pendingCount}
      selectedCategoryOptions={selectedCategoryOptions}
      unselectedCategoryOptions={unselectedCategoryOptions}
    />
  ) : (
    <AchievedReview
      achievedSections={achievedSections}
      hasSearchQuery={hasSearchQuery}
      listHeader={reviewHeader}
      onSelectWord={word => setDetail({ mode: 'achieved', word })}
    />
  );
}

type ReviewHeaderProps = {
  achievedCount: number;
  activeTab: ReviewTab;
  onClearSearch: () => void;
  onSearchChange: (query: string) => void;
  onTabChange: (tab: ReviewTab) => void;
  pendingCount: number;
  searchQuery: string;
};

function ReviewHeader({
  achievedCount,
  activeTab,
  onClearSearch,
  onSearchChange,
  onTabChange,
  pendingCount,
  searchQuery,
}: ReviewHeaderProps) {
  return (
    <View style={styles.header}>
      <CommonHeader title="리뷰" />
      <View style={styles.reviewTabs}>
        <ReviewTabButton
          count={pendingCount}
          isActive={activeTab === 'pending'}
          label="대기중"
          onPress={() => onTabChange('pending')}
        />
        <ReviewTabButton
          count={achievedCount}
          isActive={activeTab === 'achieved'}
          label="완료"
          onPress={() => onTabChange('achieved')}
        />
      </View>
      <SearchInput
        onChangeText={onSearchChange}
        onClear={onClearSearch}
        value={searchQuery}
      />
    </View>
  );
}

type ReviewTabButtonProps = {
  count: number;
  isActive: boolean;
  label: string;
  onPress: () => void;
};

function ReviewTabButton({
  count,
  isActive,
  label,
  onPress,
}: ReviewTabButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.reviewTab,
        isActive && styles.reviewTabActive,
        pressed && styles.pressed,
      ]}
    >
      <AppText
        color={isActive ? 'accentPressed' : 'textMuted'}
        numberOfLines={1}
        style={styles.reviewTabLabel}
        variant="label"
      >
        {label}
      </AppText>
      <View
        style={[styles.reviewTabCount, isActive && styles.reviewTabCountActive]}
      >
        <AppText
          color={isActive ? 'accentPressed' : 'textMuted'}
          style={styles.reviewTabCountText}
          variant="caption"
        >
          {count}
        </AppText>
      </View>
    </Pressable>
  );
}

type PendingReviewProps = {
  hasSearchQuery: boolean;
  inProgressWords: DailyWord[];
  listHeader: ReactElement;
  onAddCategory: (category: string) => void;
  onRemoveCategory: (category: string) => void;
  onSelectWord: (word: DailyWord) => void;
  pendingCount: number;
  selectedCategoryOptions: CategoryOption[];
  unselectedCategoryOptions: CategoryOption[];
};

function PendingReview({
  hasSearchQuery,
  inProgressWords,
  listHeader,
  onAddCategory,
  onRemoveCategory,
  onSelectWord,
  pendingCount,
  selectedCategoryOptions,
  unselectedCategoryOptions,
}: PendingReviewProps) {
  return (
    <FlatList
      contentContainerStyle={styles.content}
      data={inProgressWords}
      initialNumToRender={18}
      ItemSeparatorComponent={ListItemSeparator}
      keyboardShouldPersistTaps="handled"
      keyExtractor={word => word.id}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <AppText color="textMuted" variant="body">
            {hasSearchQuery
              ? '검색 결과가 없어요.'
              : '아직 대기중인 표현이 없어요.'}
          </AppText>
        </View>
      }
      ListHeaderComponent={
        <View>
          {listHeader}
          <PendingListIntro
            filteredCount={inProgressWords.length}
            onAddCategory={onAddCategory}
            onRemoveCategory={onRemoveCategory}
            pendingCount={pendingCount}
            selectedCategoryOptions={selectedCategoryOptions}
            unselectedCategoryOptions={unselectedCategoryOptions}
          />
        </View>
      }
      maxToRenderPerBatch={18}
      renderItem={({ item }) => (
        <WordListItem onPress={() => onSelectWord(item)} word={item} />
      )}
      showsVerticalScrollIndicator={false}
      windowSize={7}
    />
  );
}

type PendingListIntroProps = {
  filteredCount: number;
  onAddCategory: (category: string) => void;
  onRemoveCategory: (category: string) => void;
  pendingCount: number;
  selectedCategoryOptions: CategoryOption[];
  unselectedCategoryOptions: CategoryOption[];
};

function PendingListIntro({
  filteredCount,
  onAddCategory,
  onRemoveCategory,
  pendingCount,
  selectedCategoryOptions,
  unselectedCategoryOptions,
}: PendingListIntroProps) {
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
                제거하면 대기 목록에서도 빠져요.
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

function AchievedSectionHeader({ section }: { section: AchievedWordSection }) {
  return (
    <View style={styles.dateSection}>
      <View style={styles.dateSectionHeader}>
        <View>
          <AppText color="textStrong" variant="sectionTitle">
            {section.title}
          </AppText>
          <AppText color="textMuted" variant="caption">
            완료한 표현
          </AppText>
        </View>
        <View style={styles.sectionCountPill}>
          <AppText color="textSecondary" variant="label">
            {section.data.length}
          </AppText>
        </View>
      </View>
    </View>
  );
}

type AchievedReviewProps = {
  achievedSections: AchievedWordSection[];
  hasSearchQuery: boolean;
  listHeader: ReactElement;
  onSelectWord: (word: DailyWord) => void;
};

function AchievedReview({
  achievedSections,
  hasSearchQuery,
  listHeader,
  onSelectWord,
}: AchievedReviewProps) {
  return (
    <SectionList
      contentContainerStyle={styles.content}
      initialNumToRender={18}
      ItemSeparatorComponent={ListItemSeparator}
      keyboardShouldPersistTaps="handled"
      keyExtractor={word => word.id}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <AppText color="textMuted" variant="body">
            {hasSearchQuery
              ? '검색 결과가 없어요.'
              : '아직 완료한 표현이 없어요.'}
          </AppText>
        </View>
      }
      ListHeaderComponent={listHeader}
      maxToRenderPerBatch={18}
      renderItem={({ item }) => (
        <WordListItem onPress={() => onSelectWord(item)} word={item} />
      )}
      renderSectionHeader={({ section }) => (
        <AchievedSectionHeader section={section} />
      )}
      sections={achievedSections}
      SectionSeparatorComponent={ListSectionSeparator}
      showsVerticalScrollIndicator={false}
      stickySectionHeadersEnabled={false}
      windowSize={7}
    />
  );
}

function ListItemSeparator() {
  return <View style={styles.itemSeparator} />;
}

function ListSectionSeparator() {
  return <View style={styles.sectionSeparator} />;
}

type SearchInputProps = {
  onChangeText: (text: string) => void;
  onClear: () => void;
  value: string;
};

function SearchInput({ onChangeText, onClear, value }: SearchInputProps) {
  return (
    <View style={styles.searchBox}>
      <View style={styles.searchIcon}>
        <View style={styles.searchIconCircle} />
        <View style={styles.searchIconHandle} />
      </View>
      <TextInput
        accessibilityLabel="리뷰 표현 검색"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="never"
        onChangeText={onChangeText}
        placeholder="표현이나 뜻 검색"
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        style={styles.searchInput}
        value={value}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityLabel="검색어 지우기"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onClear}
          style={({ pressed }) => [
            styles.searchClearButton,
            pressed && styles.pressed,
          ]}
        >
          <View style={[styles.searchClearLine, styles.searchClearLineA]} />
          <View style={[styles.searchClearLine, styles.searchClearLineB]} />
        </Pressable>
      ) : null}
    </View>
  );
}

type ReviewWordDetailProps = {
  applicationSentences: string[];
  completedDate: string;
  mode: ReviewTab;
  onBack: () => void;
  onCopyText: (text: string) => void;
  onMoveToPending: () => void;
  onSpeakText: (text: string) => void;
  word: DailyWord;
};

function ReviewWordDetail({
  applicationSentences,
  completedDate,
  mode,
  onBack,
  onCopyText,
  onMoveToPending,
  onSpeakText,
  word,
}: ReviewWordDetailProps) {
  const isAchieved = mode === 'achieved';
  const categoryTone = getCategoryBadgeTone(word.category);
  const tipText = buildWhenAndHowText(word);
  const writtenApplicationSentences = applicationSentences
    .map((sentence, index) => ({
      index,
      sentence,
    }))
    .filter(item => item.sentence.length > 0);

  return (
    <View style={styles.detailWrap}>
      <CommonHeader
        onBack={onBack}
        title={isAchieved ? '완료 상세' : '표현 상세'}
      />

      <View style={styles.detailMetaRow}>
        <View
          style={[
            styles.detailBadge,
            { backgroundColor: categoryTone.background },
          ]}
        >
          <AppText
            numberOfLines={1}
            style={[styles.detailBadgeText, { color: categoryTone.text }]}
            variant="label"
          >
            {getCategoryLabel(word.category)}
          </AppText>
        </View>
        <View style={styles.detailStateBadge}>
          <AppText color="textSecondary" variant="label">
            {isAchieved ? '완료' : '대기중'}
          </AppText>
        </View>
      </View>

      <WordExpressionCard
        onCopyText={onCopyText}
        onSpeakText={onSpeakText}
        word={word}
      />

      <WordTipCard text={tipText} />

      {isAchieved ? (
        <View style={styles.completedCard}>
          <View style={styles.completedRow}>
            <AppText color="textMuted" variant="label">
              완료 날짜
            </AppText>
            <AppText color="textStrong" variant="bodyStrong">
              {formatDateGroupTitle(completedDate)}
            </AppText>
          </View>
          <View style={styles.completedSentenceBox}>
            <AppText color="textMuted" variant="label">
              내 응용문장
            </AppText>
            {writtenApplicationSentences.length > 0 ? (
              <View style={styles.completedSentenceList}>
                {writtenApplicationSentences.map(item => (
                  <View
                    key={`${word.id}-${item.index}`}
                    style={styles.completedSentenceItem}
                  >
                    <View style={styles.completedSentenceNumber}>
                      <AppText
                        color="accentPressed"
                        style={styles.completedSentenceNumberText}
                        variant="caption"
                      >
                        {item.index + 1}
                      </AppText>
                    </View>
                    <CopyableText
                      color="textSecondary"
                      onCopyText={onCopyText}
                      style={styles.completedSentence}
                      variant="body"
                    >
                      {item.sentence}
                    </CopyableText>
                  </View>
                ))}
              </View>
            ) : (
              <AppText
                color="textMuted"
                style={styles.completedSentence}
                variant="body"
              >
                저장된 응용문장이 없어요.
              </AppText>
            )}
          </View>
          <Button
            icon="↻"
            label="한번 더"
            onPress={onMoveToPending}
            style={styles.retryButton}
            variant="primary"
          />
        </View>
      ) : null}
    </View>
  );
}

type CategoryAddButtonProps = {
  onPress: () => void;
  option: CategoryOption;
};

type SelectedCategoryButtonProps = {
  canRemove: boolean;
  onPress: () => void;
  option: CategoryOption;
};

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
          ? '선택한 카테고리에서 제거합니다.'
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
          제거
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

type WordListItemProps = {
  onPress: () => void;
  word: DailyWord;
};

function WordListItem({ onPress, word }: WordListItemProps) {
  const tone = getCategoryBadgeTone(word.category);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      <View style={styles.itemText}>
        <View style={styles.itemMetaRow}>
          <View
            style={[
              styles.itemCategoryBadge,
              { backgroundColor: tone.background },
            ]}
          >
            <AppText
              numberOfLines={1}
              style={[styles.itemCategoryText, { color: tone.text }]}
              variant="caption"
            >
              {getCategoryLabel(word.category)}
            </AppText>
          </View>
        </View>
        <AppText
          color="textPrimary"
          numberOfLines={1}
          style={styles.itemTitle}
          variant="bodyStrong"
        >
          {word.phrase}
        </AppText>
        <AppText color="textSecondary" numberOfLines={2} variant="caption">
          {word.meaningKo}
        </AppText>
      </View>
      <View style={styles.itemChevronWrap}>
        <View style={styles.itemChevron} />
      </View>
    </Pressable>
  );
}

function buildAchievedDateByWordId(groups: AchievedWordGroup[]) {
  return groups.reduce<Record<string, string>>((dateByWordId, group) => {
    group.words.forEach(word => {
      dateByWordId[word.id] = group.date;
    });
    return dateByWordId;
  }, {});
}

function filterAchievedWordGroups(
  groups: AchievedWordGroup[],
  searchQuery: string,
) {
  const normalizedQuery = normalizeSearchText(searchQuery);

  if (!normalizedQuery) {
    return groups;
  }

  return groups
    .map(group => ({
      ...group,
      words: group.words.filter(word =>
        matchesWordSearch(word, normalizedQuery),
      ),
    }))
    .filter(group => group.words.length > 0);
}

function filterWords(words: DailyWord[], searchQuery: string) {
  const normalizedQuery = normalizeSearchText(searchQuery);

  if (!normalizedQuery) {
    return words;
  }

  return words.filter(word => matchesWordSearch(word, normalizedQuery));
}

function matchesWordSearch(word: DailyWord, normalizedQuery: string) {
  return normalizeSearchText(`${word.phrase} ${word.meaningKo}`).includes(
    normalizedQuery,
  );
}

function normalizeSearchText(value: string) {
  return value.trim().toLocaleLowerCase();
}

function formatDateGroupTitle(dateKey: string) {
  const date = parseDateKey(dateKey);
  if (!date) {
    return '날짜 없음';
  }

  const weekdays = [
    '일요일',
    '월요일',
    '화요일',
    '수요일',
    '목요일',
    '금요일',
    '토요일',
  ];

  return `${date.getFullYear()}년 ${
    date.getMonth() + 1
  }월 ${date.getDate()}일 ${weekdays[date.getDay()]}`;
}

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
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
  categoryScroller: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.s,
    paddingRight: spacing.md,
  },
  categorySectionBlock: {
    gap: spacing.xxs,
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
  completedCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.base,
    padding: spacing.base,
  },
  completedRow: {
    gap: spacing.xxs,
  },
  completedSentence: {
    flex: 1,
    lineHeight: 24,
  },
  completedSentenceBox: {
    backgroundColor: colors.gray50,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    padding: spacing.base,
  },
  completedSentenceItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  completedSentenceList: {
    gap: spacing.s,
  },
  completedSentenceNumber: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    height: 22,
    justifyContent: 'center',
    marginTop: 1,
    width: 22,
  },
  completedSentenceNumberText: {
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 16,
  },
  content: {
    paddingBottom: 96,
  },
  detailBadge: {
    borderRadius: 999,
    maxWidth: '72%',
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
  },
  detailBadgeText: {
    lineHeight: 17,
  },
  detailContent: {
    paddingBottom: 96,
  },
  dateSection: {
    paddingTop: spacing.lg,
  },
  dateSectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailExampleCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    padding: spacing.base,
  },
  detailExampleKo: {
    fontSize: 15,
    lineHeight: 22,
  },
  detailExampleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailExampleText: {
    lineHeight: 25,
  },
  detailExampleTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  detailExpressionGroup: {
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
  detailHeroCard: {
    backgroundColor: colors.surface,
    gap: spacing.base,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.lg,
    paddingBottom: spacing.base,
  },
  detailInfoCard: {
    backgroundColor: '#FFFBEA',
    borderColor: '#F6DF86',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.base,
  },
  detailLabelDot: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  detailLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  detailLabelText: {
    lineHeight: 18,
  },
  detailMeaning: {
    fontSize: 18,
    lineHeight: 27,
  },
  detailMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'space-between',
  },
  detailPhrase: {
    fontSize: 29,
    lineHeight: 36,
  },
  detailPhraseRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailPhraseText: {
    flex: 1,
    minWidth: 0,
  },
  detailSectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailStateBadge: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
  },
  detailTipText: {
    lineHeight: 25,
  },
  detailWrap: {
    gap: spacing.base,
  },
  emptyState: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    marginTop: spacing.s,
    padding: spacing.base,
  },
  groupList: {
    marginTop: spacing.xs,
  },
  header: {
    gap: spacing.s,
    marginBottom: spacing.base,
  },
  item: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#EDF0F3',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 86,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.s,
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 4,
      width: 0,
    },
    shadowOpacity: 0.035,
    shadowRadius: 10,
  },
  itemCategoryBadge: {
    borderRadius: 999,
    maxWidth: 132,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  itemCategoryText: {
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 15,
  },
  itemChevron: {
    borderRightColor: colors.textMuted,
    borderRightWidth: 1.7,
    borderTopColor: colors.textMuted,
    borderTopWidth: 1.7,
    height: 8,
    transform: [{ rotate: '45deg' }],
    width: 8,
  },
  itemChevronWrap: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  itemMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  itemText: {
    flex: 1,
    gap: 5,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 18,
    lineHeight: 25,
  },
  itemSeparator: {
    height: spacing.s,
  },
  listSection: {
    marginTop: spacing.lg,
  },
  listSectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  list: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  pressed: {
    opacity: 0.78,
  },
  retryButton: {
    alignSelf: 'stretch',
  },
  reviewTab: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 38,
  },
  reviewTabActive: {
    backgroundColor: colors.surface,
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 3,
      width: 0,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  reviewTabCount: {
    alignItems: 'center',
    backgroundColor: colors.gray200,
    borderRadius: 999,
    justifyContent: 'center',
    minWidth: 24,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  reviewTabCountActive: {
    backgroundColor: colors.accentSoft,
  },
  reviewTabCountText: {
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 15,
  },
  reviewTabLabel: {
    lineHeight: 18,
  },
  reviewTabs: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    flexDirection: 'row',
    gap: spacing.xxs,
    padding: spacing.xxs,
  },
  section: {
    marginTop: spacing.xl,
  },
  sectionSeparator: {
    height: spacing.xs,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: 'transparent',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  searchClearButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  searchClearLine: {
    backgroundColor: colors.textMuted,
    borderRadius: 999,
    height: 2,
    position: 'absolute',
    width: 10,
  },
  searchClearLineA: {
    transform: [{ rotate: '45deg' }],
  },
  searchClearLineB: {
    transform: [{ rotate: '-45deg' }],
  },
  searchIcon: {
    height: 18,
    position: 'relative',
    width: 18,
  },
  searchIconCircle: {
    borderColor: colors.textMuted,
    borderRadius: 6,
    borderWidth: 2,
    height: 12,
    left: 1,
    position: 'absolute',
    top: 1,
    width: 12,
  },
  searchIconHandle: {
    backgroundColor: colors.textMuted,
    borderRadius: 999,
    height: 2,
    left: 11,
    position: 'absolute',
    top: 12,
    transform: [{ rotate: '45deg' }],
    width: 7,
  },
  searchInput: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    minHeight: 40,
    paddingHorizontal: 0,
    paddingVertical: 0,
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
  selectedCategoryButton: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.s,
    minHeight: 60,
    minWidth: 168,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.s,
  },
  selectedCategoryText: {
    flex: 1,
    gap: spacing.xxs,
    minWidth: 0,
  },
});
