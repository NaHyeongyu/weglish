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
  const labelByCategory: Record<string, string> = {
    Basic: '왕초보용',
  };

  return `${emojiByCategory[category] ?? '✨'} ${
    labelByCategory[category] ?? category
  }`;
}

export function getCategoryBadgeTone(category: string): CategoryBadgeTone {
  if (!category) {
    return {
      background: colors.surfaceMuted,
      text: colors.textSecondary,
    };
  }

  return {
    background: colors.accentSoft,
    text: colors.accentPressed,
  };
}
