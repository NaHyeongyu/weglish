import type { DailyWord } from '../model/DailyWord';

export const todayWord: DailyWord = {
  id: 'serendipity',
  word: 'Serendipity',
  pronunciation: '/ser-uhn-DIP-i-tee/',
  meaning: 'A pleasant discovery that happens by chance.',
  example:
    'Finding that tiny coffee shop on a rainy morning was pure serendipity.',
};

export const previousWords: DailyWord[] = [
  {
    id: 'clarity',
    word: 'Clarity',
    pronunciation: '/KLAIR-i-tee/',
    meaning: 'The quality of being clear and easy to understand.',
    example: 'Her short note brought clarity to the plan.',
  },
  {
    id: 'resilient',
    word: 'Resilient',
    pronunciation: '/ri-ZIL-yuhnt/',
    meaning: 'Able to recover quickly after difficulty.',
    example: 'A resilient habit survives a busy week.',
  },
  {
    id: 'linger',
    word: 'Linger',
    pronunciation: '/LING-ger/',
    meaning: 'To stay longer than expected.',
    example: 'The meaning of the word lingered all day.',
  },
  {
    id: 'nuance',
    word: 'Nuance',
    pronunciation: '/NOO-ahns/',
    meaning: 'A small difference in meaning or feeling.',
    example: 'That sentence has a gentle nuance.',
  },
];
