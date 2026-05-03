import { wordBank } from './dailyWord';
import type {
  DailyWord,
  LearningStatus,
  StoredLearningStatus,
  WordProgress,
} from '../model/DailyWord';

const wordById = new Map(wordBank.map(word => [word.id, word]));
const validWordIds = new Set(wordBank.map(word => word.id));

export function getTodayDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function createInitialProgress(): WordProgress {
  return {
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

  if (
    normalizedProgress.todayDate === todayDate &&
    wordById.has(normalizedProgress.todayWordId)
  ) {
    return normalizedProgress;
  }

  const servedIdSet = new Set(normalizedProgress.servedIds);
  let nextServedIds = normalizedProgress.servedIds;
  let pendingCandidates = wordBank.filter(
    word =>
      getWordStatus(normalizedProgress, word.id) === 'pending' &&
      !servedIdSet.has(word.id),
  );

  if (pendingCandidates.length === 0) {
    nextServedIds = [];
    pendingCandidates = wordBank.filter(
      word => getWordStatus(normalizedProgress, word.id) === 'pending',
    );
  }

  const fallbackCandidates = wordBank.filter(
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
  const againWords = shuffleWords(
    wordBank.filter(word => getWordStatus(progress, word.id) === 'again'),
    progress.seed,
    'again',
  );
  const achievedWords = shuffleWords(
    wordBank.filter(word => getWordStatus(progress, word.id) === 'achieve'),
    progress.seed,
    'achieve',
  );
  const pendingCount = wordBank.reduce(
    (count, word) =>
      getWordStatus(progress, word.id) === 'pending' ? count + 1 : count,
    0,
  );

  return {
    achievedWords,
    againWords,
    pendingCount,
    totalCount: wordBank.length,
  };
}

export function setWordStatus(
  progress: WordProgress,
  wordId: string,
  status: LearningStatus,
): WordProgress {
  if (!validWordIds.has(wordId)) {
    return progress;
  }

  if (status === 'pending') {
    const statuses = { ...progress.statuses };
    delete statuses[wordId];

    return {
      ...progress,
      servedIds: progress.servedIds.filter(id => id !== wordId),
      statuses,
    };
  }

  return {
    ...progress,
    statuses: {
      ...progress.statuses,
      [wordId]: status,
    },
  };
}

function normalizeProgress(progress: WordProgress): WordProgress {
  const statuses = Object.fromEntries(
    Object.entries(progress.statuses).filter(
      ([wordId, status]) =>
        validWordIds.has(wordId) &&
        (status === 'again' || status === 'achieve'),
    ),
  ) as Record<string, StoredLearningStatus>;

  return {
    version: 1,
    seed: progress.seed || createSeed(),
    todayDate: progress.todayDate || '',
    todayWordId: validWordIds.has(progress.todayWordId)
      ? progress.todayWordId
      : '',
    servedIds: uniqueIds(progress.servedIds.filter(id => validWordIds.has(id))),
    statuses,
  };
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
