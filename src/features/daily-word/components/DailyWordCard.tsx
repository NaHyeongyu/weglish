import { StyleSheet, TextInput, View } from 'react-native';

import {
  type CategoryBadgeTone,
  getCategoryBadgeTone,
  getCategoryLabel,
} from './categoryMeta';
import type { DailyWord, LearningStatus } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, Button, CopyableText, Surface } from '../../../shared/ui';

type DailyWordCardProps = {
  applicationSentence: string;
  onApplicationSentenceChange: (sentence: string) => void;
  onCopyText: (text: string) => void;
  onMarkAchieved: () => void;
  onMoveToPending: () => void;
  onOpenReview: () => void;
  status: LearningStatus;
  todayDate: string;
  word: DailyWord;
};

export function DailyWordCard({
  applicationSentence,
  onApplicationSentenceChange,
  onCopyText,
  onMarkAchieved,
  onMoveToPending,
  onOpenReview,
  status,
  todayDate,
  word,
}: DailyWordCardProps) {
  const isAchieved = status === 'achieve';
  const handleSecondaryPress = () => {
    if (isAchieved) {
      onMoveToPending();
    }
    onOpenReview();
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <AppText color="textSecondary" style={styles.dateText} variant="body">
            {formatTodayDate(todayDate)}
          </AppText>
        </View>
        <View style={styles.headerPills}>
          <MetaBadge
            label={getCategoryLabel(word.category)}
            tone={getCategoryBadgeTone(word.category)}
          />
        </View>
      </View>

      <View style={styles.wordBlock}>
        <CopyableText
          adjustsFontSizeToFit
          minimumFontScale={0.78}
          numberOfLines={1}
          onCopyText={onCopyText}
          style={styles.wordText}
          variant="title"
        >
          {word.phrase}
        </CopyableText>
      </View>

      <AppText color="textStrong" style={styles.meaning} variant="sectionTitle">
        {word.meaningKo}
      </AppText>

      <Surface style={styles.exampleSurface}>
        <View style={styles.exampleHeader}>
          <View style={styles.exampleMarker} />
          <AppText color="textMuted" variant="label">
            EXAMPLE
          </AppText>
        </View>
        <CopyableText
          color="textPrimary"
          onCopyText={onCopyText}
          variant="bodyStrong"
        >
          {word.example}
        </CopyableText>
        <AppText color="textMuted" style={styles.exampleKo} variant="body">
          {word.exampleKo}
        </AppText>
      </Surface>

      <Surface style={styles.guideSurface} variant="muted">
        <GuideItem title="When and how" body={buildWhenAndHowText(word)} />
      </Surface>

      <Surface style={styles.applicationSurface}>
        <AppText color="textMuted" variant="label">
          응용문장 만들기
        </AppText>
        <TextInput
          accessibilityLabel="응용문장 만들기"
          autoCapitalize="sentences"
          multiline
          onChangeText={onApplicationSentenceChange}
          placeholder="이 표현으로 내 문장을 써보세요."
          placeholderTextColor={colors.textMuted}
          returnKeyType="default"
          style={styles.applicationInput}
          textAlignVertical="top"
          value={applicationSentence}
        />
      </Surface>

      <View style={styles.actions}>
        <Button
          icon="↻"
          label="한번 더 볼래요"
          onPress={handleSecondaryPress}
          style={styles.actionButton}
          variant="secondary"
        />
        <Button
          disabled={isAchieved}
          icon="✓"
          label="이해했어요"
          onPress={onMarkAchieved}
          style={styles.actionButton}
          variant={isAchieved ? 'soft' : 'primary'}
        />
      </View>
    </View>
  );
}

type MetaBadgeProps = {
  label: string;
  tone: CategoryBadgeTone;
};

function MetaBadge({ label, tone }: MetaBadgeProps) {
  return (
    <View style={[styles.metaBadge, { backgroundColor: tone.background }]}>
      <AppText
        adjustsFontSizeToFit
        minimumFontScale={0.84}
        numberOfLines={1}
        style={[styles.metaBadgeText, { color: tone.text }]}
        variant="label"
      >
        {label}
      </AppText>
    </View>
  );
}

type GuideItemProps = {
  body: string;
  title: string;
};

function GuideItem({ body, title }: GuideItemProps) {
  return (
    <View style={styles.guideItem}>
      <AppText color="textMuted" variant="label">
        {title}
      </AppText>
      <AppText color="textStrong" style={styles.guideText} variant="body">
        {body}
      </AppText>
    </View>
  );
}

function buildWhenAndHowText(word: DailyWord) {
  const usageNuance = word.usageNuance.trim();

  if (usageNuance) {
    return `${usageNuance} ${buildPatternText(word)}`;
  }

  return `${buildUsageText(word)} ${buildPatternText(word)}`;
}

function formatTodayDate(dateKey: string) {
  const date = parseDateKey(dateKey) ?? new Date();
  const weekdays = [
    '일요일',
    '월요일',
    '화요일',
    '수요일',
    '목요일',
    '금요일',
    '토요일',
  ];

  return `${date.getFullYear()}년 ${
    date.getMonth() + 1
  }월 ${date.getDate()}일 ${weekdays[date.getDay()]}`;
}

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
}

function buildUsageText(word: DailyWord) {
  return `${getCategoryUsageContext(word.category)} ${
    word.meaningKo
  }라고 말하고 싶을 때 써요.`;
}

function buildPatternText(word: DailyWord) {
  const note = word.note.trim();

  if (note) {
    return formatPatternNote(note);
  }

  const phraseParts = word.phrase.split(/\s+/);
  const prepositionIndex = findLastPrepositionIndex(phraseParts);

  if (prepositionIndex >= 0) {
    const head = phraseParts.slice(0, prepositionIndex).join(' ');
    const preposition = phraseParts[prepositionIndex];
    const objectLabel = getPrepositionObjectLabel(preposition);

    return `${head} + ${preposition} + ${objectLabel} 구조예요. ${preposition} 뒤에 말하고 싶은 대상을 붙여요.`;
  }

  return '하나의 묶음 표현으로 외우고, 예문처럼 필요한 대상이나 상황을 뒤에 붙여요.';
}

function getCategoryUsageContext(category: string) {
  const contextByCategory: Record<string, string> = {
    Basic: '기초 문장을 만들 때',
    Daily: '일상 대화에서',
    Health: '건강이나 컨디션을 말할 때',
    Interview: '면접이나 자기소개에서',
    Learning: '배움이나 성장 상황에서',
    Money: '돈, 가격, 거래를 말할 때',
    Phone: '전화나 메시지 상황에서',
    Social: '사람들과의 관계를 말할 때',
    Study: '공부나 과제 상황에서',
    Travel: '여행이나 이동 중에',
    Work: '업무 대화에서',
    'Working Holiday': '워킹홀리데이 생활에서',
  };

  return contextByCategory[category] ?? '대화에서';
}

function formatPatternNote(note: string) {
  const specialNoteByValue: Record<string, string> = {
    'also phrasal verb': '구동사처럼 하나의 표현으로 외우면 좋아요.',
    'can sound negative': '상황에 따라 부정적으로 들릴 수 있어 조심해서 써요.',
    casual: '캐주얼한 말투에서 자연스러워요.',
    'city/country': '도시나 나라 이름을 뒤에 붙여 말해요.',
    'formal/workplace': '격식 있는 자리나 업무 대화에서 쓰기 좋아요.',
    'literal or abstract': '물리적인 대상에도, 추상적인 상황에도 쓸 수 있어요.',
    'not hand out': '나눠준다는 뜻의 hand out과 헷갈리지 않게 봐요.',
    'not submit': '제출한다는 뜻이 아니라 다른 의미로 쓰이는 표현이에요.',
    'phrasal verb': '구동사처럼 하나의 표현으로 외우면 좋아요.',
    'shop/travel': '쇼핑이나 여행 상황에서 자주 써요.',
    'specific point': '정확한 지점이나 특정 포인트를 말할 때 써요.',
    spoken: '말할 때 자연스럽게 쓰는 표현이에요.',
    'spoken AU/UK': '호주/영국식 구어에서 특히 자연스러워요.',
    'to + noun/gerund': 'to 뒤에는 명사나 동명사를 붙여요.',
    'usually negative/idiom': '대체로 부정적인 뉘앙스나 관용 표현으로 쓰여요.',
  };

  const specialNote = specialNoteByValue[note];
  if (specialNote) {
    return specialNote;
  }

  if (note.includes('+')) {
    return `구조는 ${localizePatternSlots(
      note,
    )}예요. + 자리에 실제 사람, 대상, 주제를 넣어 말해요.`;
  }

  return `사용 메모: ${localizePatternSlots(note)}.`;
}

function localizePatternSlots(value: string) {
  return value
    .replace(/\bnoun\/verb-ing\b/g, '명사/동명사')
    .replace(/\bnoun\/gerund\b/g, '명사/동명사')
    .replace(/\bverb-ing\b/g, '동명사')
    .replace(/\bgerund\b/g, '동명사')
    .replace(/\bperson\/thing\b/g, '사람/대상')
    .replace(/\bperson\/company\b/g, '사람/회사')
    .replace(/\bperson\/group\b/g, '사람/그룹')
    .replace(/\bperson\/team\b/g, '사람/팀')
    .replace(/\bperson\/animal\b/g, '사람/동물')
    .replace(/\bsomeone\/something\b/g, '사람/대상')
    .replace(/\bbook\/fund\b/g, '책/자금')
    .replace(/\bfood\/money\b/g, '음식/돈')
    .replace(/\bmoney\/food\b/g, '돈/음식')
    .replace(/\bplace\/person\b/g, '장소/사람')
    .replace(/\bperson\/place\b/g, '사람/장소')
    .replace(/\bevent\/place\b/g, '행사/장소')
    .replace(/\bnoun\b/g, '명사')
    .replace(/\bperson\b/g, '사람')
    .replace(/\bthing\b/g, '대상')
    .replace(/\btopic\b/g, '주제')
    .replace(/\bfield\b/g, '분야')
    .replace(/\bgoal\b/g, '목표')
    .replace(/\btask\b/g, '일')
    .replace(/\bplace\b/g, '장소')
    .replace(/\bsource\b/g, '출처')
    .replace(/\breason\b/g, '이유')
    .replace(/\bamount\b/g, '양/금액')
    .replace(/\brule\b/g, '규칙')
    .replace(/\bneed\b/g, '필요')
    .replace(/\btarget\b/g, '대상')
    .replace(/\bpurpose\b/g, '목적')
    .replace(/\bactivity\b/g, '활동')
    .replace(/\bevent\b/g, '일/행사')
    .replace(/\bissue\b/g, '문제')
    .replace(/\bchoice\b/g, '선택')
    .replace(/\bproject\b/g, '프로젝트')
    .replace(/\bproblem\b/g, '문제')
    .replace(/\bgroup\b/g, '그룹')
    .replace(/\bteam\b/g, '팀');
}

function findLastPrepositionIndex(parts: string[]) {
  for (let index = parts.length - 1; index >= 0; index -= 1) {
    if (prepositions.has(parts[index])) {
      return index;
    }
  }

  return -1;
}

function getPrepositionObjectLabel(preposition: string) {
  const objectByPreposition: Record<string, string> = {
    about: '주제/내용',
    above: '기준보다 높은 대상',
    across: '가로지르는 대상',
    against: '반대하거나 비교하는 대상',
    among: '여러 대상',
    around: '중심 대상',
    as: '역할/자격',
    at: '목표 지점/대상',
    away: '멀어지는 방향',
    between: '두 대상',
    by: '기준/수단',
    for: '목적/이유/필요한 대상',
    from: '출발점/원인/분리 대상',
    in: '분야/활동/상태',
    into: '들어가는 대상/변화된 상태',
    of: '관련 대상',
    off: '분리되는 대상',
    on: '주제/기준/대상',
    onto: '이동해 닿는 대상',
    out: '밖으로 나가는 방향',
    over: '주제/문제',
    through: '통과하는 과정/대상',
    to: '도착점/대상/기준',
    toward: '향하는 대상',
    towards: '향하는 대상',
    under: '범주/기준',
    with: '함께하는 사람/대상',
    without: '없는 대상',
  };

  return objectByPreposition[preposition] ?? '대상';
}

const prepositions = new Set([
  'about',
  'above',
  'across',
  'against',
  'among',
  'around',
  'as',
  'at',
  'away',
  'between',
  'by',
  'for',
  'from',
  'in',
  'into',
  'of',
  'off',
  'on',
  'onto',
  'out',
  'over',
  'through',
  'to',
  'toward',
  'towards',
  'under',
  'with',
  'without',
]);

const styles = StyleSheet.create({
  actionButton: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.lg,
  },
  container: {
    width: '100%',
  },
  applicationInput: {
    color: colors.textPrimary,
    fontSize: 17,
    lineHeight: 25,
    minHeight: 88,
    paddingHorizontal: 0,
    paddingTop: spacing.sm,
  },
  applicationSurface: {
    marginTop: spacing.lg,
  },
  exampleKo: {
    marginTop: spacing.xs,
  },
  exampleHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  exampleMarker: {
    backgroundColor: colors.accent,
    borderRadius: 2,
    height: 14,
    width: 4,
  },
  exampleSurface: {
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.lg,
  },
  guideItem: {
    gap: spacing.xs,
  },
  guideSurface: {
    marginTop: spacing.lg,
  },
  guideText: {
    lineHeight: 24,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.base,
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xxs,
  },
  headerPills: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.xs,
    justifyContent: 'flex-end',
  },
  dateText: {
    fontWeight: '700',
    lineHeight: 24,
  },
  meaning: {
    marginTop: spacing.xs,
  },
  metaBadge: {
    alignItems: 'center',
    borderRadius: 6,
    justifyContent: 'center',
    minHeight: 30,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
  },
  metaBadgeText: {
    lineHeight: 17,
  },
  wordBlock: {
    paddingBottom: 0,
  },
  wordText: {
    fontSize: 40,
    letterSpacing: 0,
    lineHeight: 48,
  },
});
