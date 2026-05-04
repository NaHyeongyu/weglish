import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  buildWordLists,
  createInitialProgress,
  ensureTodayWord,
  getCategoryOptions,
  getWordById,
  getWordStatus,
  moveWordToPending,
  selectNextTodayWord,
  setApplicationSentences,
  setSelectedCategories,
  setWordStatus,
} from '../data/wordScheduling';
import type { WordProgress } from '../model/DailyWord';
import {
  loadWordProgress,
  saveWordProgress,
} from '../storage/wordProgressStorage';

const EMPTY_APPLICATION_SENTENCES: string[] = [];

export function useWordProgress() {
  const [progress, setProgress] = useState<WordProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProgress() {
      const storedProgress = await loadWordProgress();
      const nextProgress = ensureTodayWord(
        storedProgress ?? createInitialProgress(),
      );

      await saveWordProgress(nextProgress);

      if (isMounted) {
        setProgress(nextProgress);
        setIsLoading(false);
      }
    }

    loadProgress();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateProgress = useCallback(
    (recipe: (currentProgress: WordProgress) => WordProgress) => {
      setProgress(currentProgress => {
        if (!currentProgress) {
          return currentProgress;
        }

        const nextProgress = recipe(currentProgress);
        saveWordProgress(nextProgress);
        return nextProgress;
      });
    },
    [],
  );

  const markAchieved = useCallback(
    (wordId: string, applicationSentences?: string[]) => {
      updateProgress(currentProgress => {
        const progressWithSentence =
          applicationSentences === undefined
            ? currentProgress
            : setApplicationSentences(
                currentProgress,
                wordId,
                applicationSentences,
              );

        const progressWithStatus = setWordStatus(
          progressWithSentence,
          wordId,
          'achieve',
        );

        return currentProgress.todayWordId === wordId
          ? selectNextTodayWord(progressWithStatus)
          : progressWithStatus;
      });
    },
    [updateProgress],
  );

  const moveToPending = useCallback(
    (wordId: string) => {
      updateProgress(currentProgress => {
        const progressWithStatus = moveWordToPending(currentProgress, wordId);

        return currentProgress.todayWordId === wordId
          ? selectNextTodayWord(progressWithStatus)
          : progressWithStatus;
      });
    },
    [updateProgress],
  );

  const updateApplicationSentences = useCallback(
    (wordId: string, sentences: string[]) => {
      updateProgress(currentProgress =>
        setApplicationSentences(currentProgress, wordId, sentences),
      );
    },
    [updateProgress],
  );

  const updateSelectedCategories = useCallback(
    (categories: string[]) => {
      updateProgress(currentProgress =>
        ensureTodayWord(setSelectedCategories(currentProgress, categories)),
      );
    },
    [updateProgress],
  );

  const wordLists = useMemo(
    () => (progress ? buildWordLists(progress) : null),
    [progress],
  );
  const todayWord = progress ? getWordById(progress.todayWordId) : undefined;
  const todayStatus =
    progress && todayWord ? getWordStatus(progress, todayWord.id) : 'pending';
  const todayDate = progress?.todayDate ?? '';
  const applicationSentences = progress?.applicationSentences ?? {};
  const selectedCategories = progress?.selectedCategories ?? [];
  const selectedCategorySet = new Set(selectedCategories);
  const categoryOptions = getCategoryOptions();
  const unselectedCategoryOptions = categoryOptions.filter(
    option => !selectedCategorySet.has(option.category),
  );
  const needsCategorySelection = !isLoading && selectedCategories.length === 0;
  const todayApplicationSentences = todayWord
    ? applicationSentences[todayWord.id] ?? EMPTY_APPLICATION_SENTENCES
    : EMPTY_APPLICATION_SENTENCES;

  return {
    achievedWordGroups: wordLists?.achievedWordGroups ?? [],
    achievedWords: wordLists?.achievedWords ?? [],
    applicationSentences,
    categoryOptions,
    inProgressWords: wordLists?.againWords ?? [],
    isLoading,
    markAchieved,
    moveToPending,
    needsCategorySelection,
    pendingCount: wordLists?.pendingCount ?? 0,
    selectedCategories,
    todayApplicationSentences,
    todayDate,
    todayStatus,
    todayWord,
    totalCount: wordLists?.totalCount ?? 0,
    unselectedCategoryOptions,
    updateApplicationSentences,
    updateSelectedCategories,
  };
}
