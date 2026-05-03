export type LearningStatus = 'pending' | 'again' | 'achieve';

export type StoredLearningStatus = Exclude<LearningStatus, 'pending'>;

export type DailyWord = {
  id: string;
  sourceId: number;
  phrase: string;
  meaningKo: string;
  category: string;
  level: string;
  example: string;
  exampleKo: string;
  note: string;
};

export type CategoryOption = {
  category: string;
  count: number;
};

export type WordProgress = {
  applicationSentences: Record<string, string>;
  selectedCategories: string[];
  version: 1;
  seed: string;
  todayDate: string;
  todayWordId: string;
  servedIds: string[];
  statuses: Record<string, StoredLearningStatus>;
};
