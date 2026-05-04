import { colors } from '../../../shared/theme/colors';

export type CategoryBadgeTone = {
  background: string;
  text: string;
};

export function getCategoryLabel(category: string) {
  const emojiByCategory: Record<string, string> = {
    Basic: '🔤',
    Daily: '🌿',
    Health: '🩺',
    Interview: '🗣️',
    Learning: '📘',
    Money: '💳',
    Phone: '☎️',
    Social: '🤝',
    Study: '📚',
    Travel: '✈️',
    Work: '💼',
    'Working Holiday': '🧳',
  };

  return `${emojiByCategory[category] ?? '✨'} ${category}`;
}

export function getCategoryBadgeTone(category: string): CategoryBadgeTone {
  const toneByCategory: Record<string, CategoryBadgeTone> = {
    Basic: {
      background: '#EEF2FF',
      text: '#3949A8',
    },
    Daily: {
      background: '#E6F7EF',
      text: '#087443',
    },
    Health: {
      background: '#FFE9E6',
      text: '#B93324',
    },
    Interview: {
      background: '#F0E9FF',
      text: '#6542A5',
    },
    Learning: {
      background: '#E8F3FF',
      text: '#0A5FC8',
    },
    Money: {
      background: '#FFF4D6',
      text: '#956300',
    },
    Phone: {
      background: '#E3F8FA',
      text: '#08727B',
    },
    Social: {
      background: '#E9F7F5',
      text: '#126D62',
    },
    Study: {
      background: '#EEF0FF',
      text: '#4954A5',
    },
    Travel: {
      background: '#E8F7FF',
      text: '#0B6D9A',
    },
    Work: {
      background: '#EDEFF2',
      text: '#394150',
    },
    'Working Holiday': {
      background: '#FFF0E5',
      text: '#A14D10',
    },
  };

  return (
    toneByCategory[category] ?? {
      background: colors.surfaceMuted,
      text: colors.textSecondary,
    }
  );
}
