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

export type WordProgress = {
  version: 1;
  seed: string;
  todayDate: string;
  todayWordId: string;
  servedIds: string[];
  statuses: Record<string, StoredLearningStatus>;
};
