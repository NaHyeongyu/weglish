import { wordBank } from './dailyWord';
import {
  buildWordLists,
  createInitialProgress,
  ensureTodayWord,
  getWordStatus,
  setWordStatus,
} from './wordScheduling';

function testDate(dayOffset: number) {
  return new Date(2026, 4, 3 + dayOffset, 9);
}

describe('word scheduling', () => {
  it('uses the generated workbook data with stable unique ids', () => {
    const ids = new Set(wordBank.map(word => word.id));

    expect(wordBank).toHaveLength(731);
    expect(ids.size).toBe(wordBank.length);
  });

  it('selects new pending words without repeats', () => {
    let progress = {
      ...createInitialProgress(),
      seed: 'fixed-test-seed',
    };
    const selectedIds = new Set<string>();

    for (let offset = 0; offset < 40; offset += 1) {
      progress = ensureTodayWord(progress, testDate(offset));

      expect(selectedIds.has(progress.todayWordId)).toBe(false);
      selectedIds.add(progress.todayWordId);
      expect(getWordStatus(progress, progress.todayWordId)).toBe('again');
    }

    expect(selectedIds.size).toBe(40);
  });

  it('moves achieved words back into the pending daily pool', () => {
    let progress = {
      ...createInitialProgress(),
      seed: 'status-test-seed',
    };

    progress = ensureTodayWord(progress, testDate(0));
    const wordId = progress.todayWordId;
    const untouchedWord = wordBank.find(word => word.id !== wordId);

    expect(untouchedWord).toBeDefined();
    expect(getWordStatus(progress, untouchedWord!.id)).toBe('pending');

    progress = setWordStatus(progress, wordId, 'achieve');
    expect(getWordStatus(progress, wordId)).toBe('achieve');
    expect(
      buildWordLists(progress).achievedWords.some(word => word.id === wordId),
    ).toBe(true);

    progress = setWordStatus(progress, wordId, 'again');
    expect(getWordStatus(progress, wordId)).toBe('again');

    progress = setWordStatus(progress, wordId, 'pending');
    const lists = buildWordLists(progress);

    expect(getWordStatus(progress, wordId)).toBe('pending');
    expect(progress.servedIds.includes(wordId)).toBe(false);
    expect(lists.againWords.some(word => word.id === wordId)).toBe(false);
    expect(lists.achievedWords.some(word => word.id === wordId)).toBe(false);
  });
});
