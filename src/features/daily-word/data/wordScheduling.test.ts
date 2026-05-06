import { wordBank } from './dailyWord';
import {
  availableCategories,
  buildWordLists,
  createInitialProgress,
  ensureTodayWord,
  getWordStatus,
  moveWordToPending,
  selectNextTodayWord,
  setApplicationSentences,
  setSelectedCategories,
  setWordStatus,
} from './wordScheduling';
import type { WordProgress } from '../model/DailyWord';

function testDate(dayOffset: number) {
  return new Date(2026, 4, 3 + dayOffset, 9);
}

function createProgressWithAllCategories(seed: string) {
  return setSelectedCategories(
    {
      ...createInitialProgress(),
      seed,
    },
    availableCategories,
  );
}

describe('word scheduling', () => {
  it('uses the generated workbook data with stable unique ids', () => {
    const ids = new Set(wordBank.map(word => word.id));
    const categoryCounts = wordBank.reduce<Record<string, number>>(
      (counts, word) => {
        counts[word.category] = (counts[word.category] ?? 0) + 1;
        return counts;
      },
      {},
    );

    expect(wordBank).toHaveLength(1290);
    expect(ids.size).toBe(wordBank.length);
    expect(categoryCounts).toEqual({
      Basic: 249,
      Daily: 521,
      Travel: 70,
      Work: 450,
    });
  });

  it('waits for category selection before choosing a today word', () => {
    const progress = ensureTodayWord(createInitialProgress(), testDate(0));

    expect(progress.selectedCategories).toEqual([]);
    expect(progress.todayWordId).toBe('');
    expect(buildWordLists(progress).totalCount).toBe(0);
  });

  it('selects new pending words without repeats', () => {
    let progress = createProgressWithAllCategories('fixed-test-seed');
    const selectedIds = new Set<string>();

    for (let offset = 0; offset < 40; offset += 1) {
      progress =
        offset === 0
          ? ensureTodayWord(progress, testDate(offset))
          : selectNextTodayWord(progress, testDate(offset));

      expect(selectedIds.has(progress.todayWordId)).toBe(false);
      selectedIds.add(progress.todayWordId);
      expect(getWordStatus(progress, progress.todayWordId)).toBe('pending');
    }

    expect(selectedIds.size).toBe(40);
  });

  it('moves achieved words into completed and back into the pending pool', () => {
    let progress = createProgressWithAllCategories('status-test-seed');

    progress = ensureTodayWord(progress, testDate(0));
    const wordId = progress.todayWordId;
    const untouchedWord = wordBank.find(word => word.id !== wordId);

    expect(untouchedWord).toBeDefined();
    expect(getWordStatus(progress, untouchedWord!.id)).toBe('pending');

    progress = setWordStatus(progress, wordId, 'achieve', testDate(2));
    expect(getWordStatus(progress, wordId)).toBe('achieve');
    expect(progress.achievedDates[wordId]).toBe('2026-05-05');

    const achievedLists = buildWordLists(progress);
    expect(achievedLists.achievedWords.some(word => word.id === wordId)).toBe(
      true,
    );
    expect(achievedLists.achievedWordGroups).toHaveLength(1);
    expect(achievedLists.achievedWordGroups[0]).toMatchObject({
      date: '2026-05-05',
      words: [expect.objectContaining({ id: wordId })],
    });

    progress = setWordStatus(progress, wordId, 'pending');
    const lists = buildWordLists(progress);

    expect(getWordStatus(progress, wordId)).toBe('pending');
    expect(progress.achievedDates[wordId]).toBeUndefined();
    expect(lists.againWords.some(word => word.id === wordId)).toBe(true);
    expect(lists.achievedWords.some(word => word.id === wordId)).toBe(false);
  });

  it('advances to another pending word after completing the current word', () => {
    let progress = createProgressWithAllCategories('advance-test-seed');

    progress = ensureTodayWord(progress, testDate(0));
    const firstWordId = progress.todayWordId;

    progress = setWordStatus(progress, firstWordId, 'achieve', testDate(0));
    progress = selectNextTodayWord(progress, testDate(0));

    expect(getWordStatus(progress, firstWordId)).toBe('achieve');
    expect(progress.todayWordId).not.toBe(firstWordId);
    expect(getWordStatus(progress, progress.todayWordId)).toBe('pending');
  });

  it('stores and clears application sentences by word id', () => {
    let progress = createProgressWithAllCategories('application-sentence-seed');

    progress = ensureTodayWord(progress, testDate(0));
    const wordId = progress.todayWordId;

    progress = setApplicationSentences(progress, wordId, [
      'My team specializes in customer support.',
      '',
      'My team specialized in customer support last year.',
    ]);
    expect(progress.applicationSentences[wordId]).toEqual([
      'My team specializes in customer support.',
      '',
      'My team specialized in customer support last year.',
    ]);

    progress = setWordStatus(progress, wordId, 'achieve');
    expect(progress.applicationSentences[wordId]).toEqual([
      'My team specializes in customer support.',
      '',
      'My team specialized in customer support last year.',
    ]);

    progress = setApplicationSentences(progress, wordId, []);
    expect(progress.applicationSentences[wordId]).toBeUndefined();
  });

  it('normalizes legacy single application sentences into sentence lists', () => {
    let progress = createProgressWithAllCategories('legacy-sentence-seed');

    progress = ensureTodayWord(progress, testDate(0));
    const wordId = progress.todayWordId;
    const legacyProgress = {
      ...progress,
      applicationSentences: {
        [wordId]: 'I will look into it.',
      },
    } as unknown as WordProgress;

    const normalizedProgress = ensureTodayWord(legacyProgress, testDate(0));

    expect(normalizedProgress.applicationSentences[wordId]).toEqual([
      'I will look into it.',
    ]);
  });

  it('clears the application sentence when a completed word returns to pending', () => {
    let progress = createProgressWithAllCategories('retry-clears-sentence');

    progress = ensureTodayWord(progress, testDate(0));
    const wordId = progress.todayWordId;
    progress = setApplicationSentences(progress, wordId, [
      'I will look into it.',
    ]);
    progress = setWordStatus(progress, wordId, 'achieve', testDate(1));

    progress = moveWordToPending(progress, wordId);

    expect(getWordStatus(progress, wordId)).toBe('pending');
    expect(progress.achievedDates[wordId]).toBeUndefined();
    expect(progress.applicationSentences[wordId]).toBeUndefined();
  });

  it('limits today word selection to chosen categories', () => {
    let progress = setSelectedCategories(
      {
        ...createInitialProgress(),
        seed: 'category-filter-seed',
      },
      ['Work'],
    );

    for (let offset = 0; offset < 20; offset += 1) {
      progress = ensureTodayWord(progress, testDate(offset));
      const selectedWord = wordBank.find(
        word => word.id === progress.todayWordId,
      );

      expect(selectedWord).toBeDefined();
      expect(selectedWord!.category).toBe('Work');
    }
  });

  it('keeps completed history visible after removing its category', () => {
    const workWord = wordBank.find(word => word.category === 'Work');

    expect(workWord).toBeDefined();

    let progress = setSelectedCategories(
      {
        ...createInitialProgress(),
        seed: 'completed-history-seed',
      },
      ['Work', 'Daily'],
    );

    progress = setWordStatus(progress, workWord!.id, 'achieve', testDate(2));
    progress = setSelectedCategories(progress, ['Daily']);

    const lists = buildWordLists(progress);

    expect(lists.achievedWords.some(word => word.id === workWord!.id)).toBe(
      true,
    );
    expect(
      lists.achievedWordGroups.some(group =>
        group.words.some(word => word.id === workWord!.id),
      ),
    ).toBe(true);
    expect(lists.againWords.some(word => word.id === workWord!.id)).toBe(false);
    expect(lists.pendingCount).toBe(
      wordBank.filter(
        word => word.category === 'Daily' && word.id !== workWord!.id,
      ).length,
    );
  });
});
