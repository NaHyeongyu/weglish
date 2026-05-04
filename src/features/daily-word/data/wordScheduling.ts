import { wordBank } from './dailyWord';
import type {
  AchievedWordGroup,
  CategoryOption,
  DailyWord,
  LearningStatus,
  StoredLearningStatus,
  WordProgress,
} from '../model/DailyWord';

const wordById = new Map(wordBank.map(word => [word.id, word]));
const validWordIds = new Set(wordBank.map(word => word.id));
export const availableCategories = Array.from(
  new Set(wordBank.map(word => word.category)),
).sort((categoryA, categoryB) => categoryA.localeCompare(categoryB));
const validCategories = new Set(availableCategories);
const categoryCounts = wordBank.reduce<Record<string, number>>(
  (counts, word) => {
    counts[word.category] = (counts[word.category] ?? 0) + 1;
    return counts;
  },
  {},
);

export function getTodayDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function createInitialProgress(): WordProgress {
  return {
    achievedDates: {},
    applicationSentences: {},
    selectedCategories: [],
    version: 1,
    seed: createSeed(),
    todayDate: '',
    todayWordId: '',
    servedIds: [],
    statuses: {},
  };
}

export function ensureTodayWord(
  progress: WordProgress,
  date = new Date(),
): WordProgress {
  const todayDate = getTodayDateKey(date);
  const normalizedProgress = normalizeProgress(progress);
  const eligibleWords = getEligibleWords(normalizedProgress);

  if (eligibleWords.length === 0) {
    return {
      ...normalizedProgress,
      todayDate: '',
      todayWordId: '',
      servedIds: [],
    };
  }

  if (
    normalizedProgress.todayDate === todayDate &&
    wordById.has(normalizedProgress.todayWordId)
  ) {
    return normalizedProgress;
  }

  const servedIdSet = new Set(normalizedProgress.servedIds);
  let nextServedIds = normalizedProgress.servedIds;
  let pendingCandidates = eligibleWords.filter(
    word =>
      getWordStatus(normalizedProgress, word.id) === 'pending' &&
      !servedIdSet.has(word.id),
  );

  if (pendingCandidates.length === 0) {
    nextServedIds = [];
    pendingCandidates = eligibleWords.filter(
      word => getWordStatus(normalizedProgress, word.id) === 'pending',
    );
  }

  const fallbackCandidates = eligibleWords.filter(
    word => getWordStatus(normalizedProgress, word.id) !== 'achieve',
  );
  const candidates =
    pendingCandidates.length > 0 ? pendingCandidates : fallbackCandidates;
  const selectedWord =
    chooseWord(candidates, normalizedProgress.seed, todayDate) ?? wordBank[0];

  const statuses = { ...normalizedProgress.statuses };
  if (statuses[selectedWord.id] === undefined) {
    statuses[selectedWord.id] = 'again';
  }

  return {
    ...normalizedProgress,
    todayDate,
    todayWordId: selectedWord.id,
    servedIds: uniqueIds([...nextServedIds, selectedWord.id]),
    statuses,
  };
}

export function getCategoryOptions(): CategoryOption[] {
  return availableCategories.map(category => ({
    category,
    count: categoryCounts[category] ?? 0,
  }));
}

export function getWordStatus(
  progress: WordProgress,
  wordId: string,
): LearningStatus {
  return progress.statuses[wordId] ?? 'pending';
}

export function getWordById(wordId: string): DailyWord | undefined {
  return wordById.get(wordId);
}

export function buildWordLists(progress: WordProgress) {
  const eligibleWords = getEligibleWords(progress);
  const againWords = shuffleWords(
    eligibleWords.filter(word => getWordStatus(progress, word.id) === 'again'),
    progress.seed,
    'again',
  );
  const achievedWords = shuffleWords(
    eligibleWords.filter(
      word => getWordStatus(progress, word.id) === 'achieve',
    ),
    progress.seed,
    'achieve',
  );
  const pendingCount = eligibleWords.reduce(
    (count, word) =>
      getWordStatus(progress, word.id) === 'pending' ? count + 1 : count,
    0,
  );

  return {
    achievedWordGroups: groupAchievedWordsByDate(achievedWords, progress),
    achievedWords,
    againWords,
    pendingCount,
    totalCount: eligibleWords.length,
  };
}

export function setWordStatus(
  progress: WordProgress,
  wordId: string,
  status: LearningStatus,
  date = new Date(),
): WordProgress {
  if (!validWordIds.has(wordId)) {
    return progress;
  }

  const achievedDates = { ...progress.achievedDates };

  if (status === 'pending') {
    const statuses = { ...progress.statuses };
    delete statuses[wordId];
    delete achievedDates[wordId];

    return {
      ...progress,
      achievedDates,
      servedIds: progress.servedIds.filter(id => id !== wordId),
      statuses,
    };
  }

  if (status === 'again') {
    delete achievedDates[wordId];
  } else {
    achievedDates[wordId] = getTodayDateKey(date);
  }

  return {
    ...progress,
    achievedDates,
    statuses: {
      ...progress.statuses,
      [wordId]: status,
    },
  };
}

export function setApplicationSentence(
  progress: WordProgress,
  wordId: string,
  sentence: string,
): WordProgress {
  if (!validWordIds.has(wordId)) {
    return progress;
  }

  const applicationSentences = { ...progress.applicationSentences };

  if (sentence.length === 0) {
    delete applicationSentences[wordId];
  } else {
    applicationSentences[wordId] = sentence;
  }

  return {
    ...progress,
    applicationSentences,
  };
}

export function setSelectedCategories(
  progress: WordProgress,
  categories: string[],
): WordProgress {
  const selectedCategories = uniqueIds(
    categories.filter(category => validCategories.has(category)),
  );
  const selectedCategorySet = new Set(selectedCategories);
  const todayWord = wordById.get(progress.todayWordId);
  const keepsTodayWord =
    todayWord !== undefined && selectedCategorySet.has(todayWord.category);

  return {
    ...progress,
    selectedCategories,
    todayDate: keepsTodayWord ? progress.todayDate : '',
    todayWordId: keepsTodayWord ? progress.todayWordId : '',
    servedIds: progress.servedIds.filter(wordId => {
      const word = wordById.get(wordId);
      return word !== undefined && selectedCategorySet.has(word.category);
    }),
  };
}

function normalizeProgress(progress: WordProgress): WordProgress {
  const selectedCategories = uniqueIds(
    (progress.selectedCategories ?? []).filter(category =>
      validCategories.has(category),
    ),
  );
  const selectedCategorySet = new Set(selectedCategories);
  const statuses = Object.fromEntries(
    Object.entries(progress.statuses).filter(
      ([wordId, status]) =>
        validWordIds.has(wordId) &&
        (status === 'again' || status === 'achieve'),
    ),
  ) as Record<string, StoredLearningStatus>;
  const applicationSentences = Object.fromEntries(
    Object.entries(progress.applicationSentences ?? {}).filter(
      ([wordId, sentence]) =>
        validWordIds.has(wordId) && typeof sentence === 'string',
    ),
  ) as Record<string, string>;
  const achievedDates = Object.fromEntries(
    Object.entries(progress.achievedDates ?? {}).filter(
      ([wordId, date]) => validWordIds.has(wordId) && typeof date === 'string',
    ),
  ) as Record<string, string>;
  const todayWord = wordById.get(progress.todayWordId);

  return {
    achievedDates,
    applicationSentences,
    selectedCategories,
    version: 1,
    seed: progress.seed || createSeed(),
    todayDate: progress.todayDate || '',
    todayWordId:
      todayWord !== undefined && selectedCategorySet.has(todayWord.category)
        ? progress.todayWordId
        : '',
    servedIds: uniqueIds(
      progress.servedIds.filter(id => {
        const word = wordById.get(id);
        return word !== undefined && selectedCategorySet.has(word.category);
      }),
    ),
    statuses,
  };
}

function groupAchievedWordsByDate(
  achievedWords: DailyWord[],
  progress: WordProgress,
): AchievedWordGroup[] {
  const wordGroups = achievedWords.reduce<Record<string, DailyWord[]>>(
    (groups, word) => {
      const date = progress.achievedDates[word.id] ?? '';
      groups[date] = [...(groups[date] ?? []), word];
      return groups;
    },
    {},
  );

  return Object.entries(wordGroups)
    .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
    .map(([date, words]) => ({
      date,
      words,
    }));
}

function getEligibleWords(progress: WordProgress) {
  if (progress.selectedCategories.length === 0) {
    return [];
  }

  const selectedCategorySet = new Set(progress.selectedCategories);
  return wordBank.filter(word => selectedCategorySet.has(word.category));
}

function chooseWord(
  words: DailyWord[],
  seed: string,
  salt: string,
): DailyWord | undefined {
  if (words.length === 0) {
    return undefined;
  }

  const index = hashString(`${seed}:${salt}:${words.length}`) % words.length;
  return words[index];
}

function shuffleWords(words: DailyWord[], seed: string, salt: string) {
  return [...words].sort(
    (a, b) =>
      hashString(`${seed}:${salt}:${a.id}`) -
      hashString(`${seed}:${salt}:${b.id}`),
  );
}

function hashString(value: string) {
  let hash = 5381;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 33 + value.charCodeAt(index)) % 2147483647;
  }

  return hash;
}

function uniqueIds(ids: string[]) {
  return Array.from(new Set(ids));
}

function createSeed() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
