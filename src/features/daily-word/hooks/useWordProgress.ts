import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  buildWordLists,
  createInitialProgress,
  ensureTodayWord,
  getWordById,
  getWordStatus,
  setWordStatus,
} from '../data/wordScheduling';
import type { WordProgress } from '../model/DailyWord';
import {
  loadWordProgress,
  saveWordProgress,
} from '../storage/wordProgressStorage';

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
    (wordId: string) => {
      updateProgress(currentProgress =>
        setWordStatus(currentProgress, wordId, 'achieve'),
      );
    },
    [updateProgress],
  );

  const moveToPending = useCallback(
    (wordId: string) => {
      updateProgress(currentProgress =>
        setWordStatus(currentProgress, wordId, 'pending'),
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

  return {
    achievedWords: wordLists?.achievedWords ?? [],
    inProgressWords: wordLists?.againWords ?? [],
    isLoading,
    markAchieved,
    moveToPending,
    pendingCount: wordLists?.pendingCount ?? 0,
    todayStatus,
    todayWord,
    totalCount: wordLists?.totalCount ?? 0,
  };
}
