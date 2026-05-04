import AsyncStorage from '@react-native-async-storage/async-storage';

import type { WordProgress } from '../model/DailyWord';

const STORAGE_KEY = '@one-day-one-word/word-progress/v1';

export async function loadWordProgress(): Promise<WordProgress | null> {
  const rawValue = await AsyncStorage.getItem(STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    const value = JSON.parse(rawValue) as Partial<WordProgress>;
    if (
      value.version !== 1 ||
      typeof value.seed !== 'string' ||
      typeof value.todayDate !== 'string' ||
      typeof value.todayWordId !== 'string' ||
      !Array.isArray(value.servedIds) ||
      (value.achievedDates !== undefined &&
        (typeof value.achievedDates !== 'object' ||
          value.achievedDates === null)) ||
      (value.selectedCategories !== undefined &&
        !Array.isArray(value.selectedCategories)) ||
      typeof value.statuses !== 'object' ||
      value.statuses === null ||
      (value.applicationSentences !== undefined &&
        (typeof value.applicationSentences !== 'object' ||
          value.applicationSentences === null))
    ) {
      return null;
    }
    return value as WordProgress;
  } catch {
    return null;
  }
}

export async function saveWordProgress(progress: WordProgress) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}
