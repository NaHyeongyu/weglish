import { useEffect, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  UIManager,
  View,
} from 'react-native';

import {
  type CategoryBadgeTone,
  getCategoryBadgeTone,
  getCategoryLabel,
} from './categoryMeta';
import type { DailyWord } from '../model/DailyWord';
import { colors } from '../../../shared/theme/colors';
import { spacing } from '../../../shared/theme/spacing';
import { AppText, CopyableText, SpeechButton } from '../../../shared/ui';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

type DailyWordCardProps = {
  applicationSentence: string;
  onApplicationSentenceChange: (sentence: string) => void;
  onCopyText: (text: string) => void;
  onSpeakText: (text: string) => void;
  todayDate: string;
  word: DailyWord;
};

export function DailyWordCard({
  applicationSentence,
  onApplicationSentenceChange,
  onCopyText,
  onSpeakText,
  todayDate,
  word,
}: DailyWordCardProps) {
  const [isApplicationInputFocused, setIsApplicationInputFocused] =
    useState(false);
  const [isTipExpanded, setIsTipExpanded] = useState(false);
  const applicationLength = applicationSentence.length;
  const tipText = buildWhenAndHowText(word);
  const canToggleTip = tipText.length > 70;

  useEffect(() => {
    setIsTipExpanded(false);
  }, [word.id]);

  const handleToggleTip = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsTipExpanded(value => !value);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <View style={styles.dateRow}>
            <CalendarGlyph />
            <AppText
              color="textSecondary"
              style={styles.dateText}
              variant="body"
            >
              {formatTodayDate(todayDate)}
            </AppText>
          </View>
        </View>
        <View style={styles.headerPills}>
          <MetaBadge
            label={getCategoryLabel(word.category)}
            tone={getCategoryBadgeTone(word.category)}
          />
        </View>
      </View>

      <View style={[styles.expressionGroup, styles.heroShadow]}>
        <View style={styles.heroCard}>
          <View style={styles.wordBlock}>
            <View style={styles.wordTextWrap}>
              <CopyableText
                numberOfLines={2}
                onCopyText={onCopyText}
                style={styles.wordText}
                variant="title"
              >
                {word.phrase}
              </CopyableText>
            </View>
            <SpeechButton
              accessibilityLabel={`${word.phrase} 발음 듣기`}
              onSpeakText={onSpeakText}
              size="regular"
              style={styles.wordSpeechButton}
              text={word.phrase}
            />
          </View>
          <AppText color="textStrong" style={styles.meaning} variant="body">
            {word.meaningKo}
          </AppText>
        </View>

        <View style={styles.connectedExampleCard}>
          <View style={styles.cardHeader}>
            <SectionLabel icon="↳" label="Example" tone="accent" />
          </View>
          <View style={styles.exampleTextRow}>
            <View style={styles.exampleSentence}>
              <CopyableText
                color="textPrimary"
                onCopyText={onCopyText}
                style={styles.exampleText}
                variant="bodyStrong"
              >
                {word.example}
              </CopyableText>
            </View>
            <SpeechButton
              accessibilityLabel="예문 발음 듣기"
              onSpeakText={onSpeakText}
              size="small"
              style={styles.exampleSpeechButton}
              text={word.example}
            />
          </View>
          <AppText color="textMuted" style={styles.exampleKo} variant="body">
            {word.exampleKo}
          </AppText>
        </View>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.tipCard}>
          <View style={styles.sectionHeader}>
            <SectionLabel icon="i" label="Tip" />
          </View>
          <AppText
            color="textSecondary"
            ellipsizeMode="tail"
            numberOfLines={canToggleTip && !isTipExpanded ? 2 : undefined}
            style={styles.guideText}
            variant="body"
          >
            {tipText}
          </AppText>
          {canToggleTip ? (
            <Pressable
              accessibilityLabel={isTipExpanded ? 'Tip 접기' : 'Tip 더보기'}
              accessibilityRole="button"
              onPress={handleToggleTip}
              style={({ pressed }) => [
                styles.tipToggleButton,
                pressed && styles.tipTogglePressed,
              ]}
            >
              <AppText
                color="textPrimary"
                style={styles.tipToggleText}
                variant="label"
              >
                {isTipExpanded ? '접기' : '더보기'}
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.infoSection}>
        <View
          style={[
            styles.applicationInputBox,
            isApplicationInputFocused && styles.applicationInputBoxFocused,
          ]}
        >
          <View style={styles.applicationInputHeader}>
            <SectionLabel icon="✎" label="응용문장 만들기" tone="accent" />
          </View>
          <View style={styles.applicationInputInner}>
            <TextInput
              accessibilityLabel="응용문장 만들기"
              autoCapitalize="sentences"
              blurOnSubmit={false}
              maxLength={200}
              multiline
              onBlur={() => setIsApplicationInputFocused(false)}
              onChangeText={onApplicationSentenceChange}
              onFocus={() => setIsApplicationInputFocused(true)}
              placeholder="오늘 표현을 사용해서 내 문장을 만들어보세요."
              placeholderTextColor={colors.textMuted}
              returnKeyType="default"
              style={styles.applicationInput}
              textAlignVertical="top"
              value={applicationSentence}
            />
            <AppText
              color="textMuted"
              style={styles.characterCount}
              variant="caption"
            >
              {applicationLength} / 200
            </AppText>
          </View>
        </View>
      </View>
    </View>
  );
}

type SectionLabelProps = {
  icon?: string;
  label: string;
  tone?: 'accent' | 'muted' | 'warning';
};

function SectionLabel({ icon, label, tone = 'muted' }: SectionLabelProps) {
  return (
    <View style={styles.sectionLabelRow}>
      {icon ? (
        <AppText
          style={[styles.sectionIcon, labelToneStyles[tone]]}
          variant="body"
        >
          {icon}
        </AppText>
      ) : null}
      <AppText
        style={[styles.sectionLabel, labelToneStyles[tone]]}
        variant="label"
      >
        {label}
      </AppText>
    </View>
  );
}

function CalendarGlyph() {
  return (
    <View style={styles.calendarGlyph}>
      <View style={styles.calendarGlyphTop} />
      <View style={styles.calendarGlyphBody}>
        <View style={styles.calendarGlyphLine} />
        <View style={styles.calendarGlyphLineShort} />
      </View>
    </View>
  );
}

type MetaBadgeProps = {
  label: string;
  tone: CategoryBadgeTone;
};

function MetaBadge({ label, tone }: MetaBadgeProps) {
  const { icon, text } = splitBadgeLabel(label);

  return (
    <View style={[styles.metaBadge, { backgroundColor: tone.background }]}>
      {icon ? (
        <View style={styles.metaBadgeIconBox}>
          <AppText style={styles.metaBadgeIcon} variant="caption">
            {icon}
          </AppText>
        </View>
      ) : null}
      <AppText
        adjustsFontSizeToFit
        minimumFontScale={0.84}
        numberOfLines={1}
        style={[styles.metaBadgeText, { color: tone.text }]}
        variant="label"
      >
        {text}
      </AppText>
    </View>
  );
}

function splitBadgeLabel(label: string) {
  const [iconCandidate, ...textParts] = label.split(' ');

  if (textParts.length === 0) {
    return {
      icon: '',
      text: label,
    };
  }

  return {
    icon: iconCandidate,
    text: textParts.join(' '),
  };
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
  heroShadow: {
    elevation: 4,
    shadowColor: colors.gray900,
    shadowOffset: {
      height: 14,
      width: 0,
    },
    shadowOpacity: 0.1,
    shadowRadius: 28,
  },
  container: {
    width: '100%',
  },
  applicationInput: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 23,
    minHeight: 74,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  applicationInputBox: {
    backgroundColor: colors.surface,
    borderColor: '#EDF1F5',
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    minHeight: 154,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
  },
  applicationInputBoxFocused: {
    borderColor: colors.accent,
  },
  applicationInputHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.s,
    justifyContent: 'space-between',
  },
  applicationInputInner: {
    backgroundColor: colors.gray50,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  calendarGlyph: {
    borderColor: colors.textMuted,
    borderRadius: 3,
    borderWidth: 1.4,
    height: 16,
    overflow: 'hidden',
    width: 16,
  },
  calendarGlyphBody: {
    gap: 2,
    paddingHorizontal: 3,
    paddingTop: 3,
  },
  calendarGlyphLine: {
    backgroundColor: colors.textMuted,
    borderRadius: 999,
    height: 1.5,
    width: 8,
  },
  calendarGlyphLineShort: {
    backgroundColor: colors.textMuted,
    borderRadius: 999,
    height: 1.5,
    width: 5,
  },
  calendarGlyphTop: {
    backgroundColor: colors.textMuted,
    height: 4,
    width: '100%',
  },
  characterCount: {
    alignSelf: 'flex-end',
    lineHeight: 18,
  },
  exampleKo: {
    fontSize: 15,
    lineHeight: 22,
  },
  connectedExampleCard: {
    borderTopColor: '#EDF1F5',
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  exampleText: {
    flex: 1,
    fontSize: 17,
    lineHeight: 25,
  },
  exampleSentence: {
    alignItems: 'center',
    flex: 1,
  },
  exampleSpeechButton: {
    transform: [{ translateY: 1 }],
  },
  exampleTextRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.s,
  },
  infoSection: {
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  guideText: {
    fontSize: 15,
    lineHeight: 23,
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
  dateRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  heroCard: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  expressionGroup: {
    backgroundColor: colors.surface,
    borderColor: '#DCEBFF',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  meaning: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 25,
  },
  metaBadge: {
    alignItems: 'center',
    borderColor: '#D6E8FF',
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.xxs,
    justifyContent: 'center',
    minHeight: 28,
    paddingLeft: 5,
    paddingRight: spacing.xs,
    paddingVertical: 4,
  },
  metaBadgeIcon: {
    fontSize: 11,
    lineHeight: 14,
  },
  metaBadgeIconBox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#CFE3FF',
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    height: 19,
    justifyContent: 'center',
    width: 19,
  },
  metaBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 16,
  },
  sectionLabel: {
    fontSize: 14,
    letterSpacing: 0,
    lineHeight: 19,
  },
  sectionIcon: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 20,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  tipToggleButton: {
    alignSelf: 'flex-end',
    paddingLeft: spacing.s,
    paddingVertical: spacing.xxs,
  },
  tipTogglePressed: {
    opacity: 0.72,
  },
  tipToggleText: {
    fontSize: 14,
    lineHeight: 19,
  },
  tipCard: {
    backgroundColor: colors.surface,
    borderColor: '#EDF1F5',
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.s,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  wordBlock: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.base,
    minHeight: 44,
    paddingBottom: 0,
  },
  wordTextWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  wordText: {
    color: colors.textPrimary,
    fontSize: 31,
    letterSpacing: 0,
    lineHeight: 38,
  },
  wordSpeechButton: {
    transform: [{ translateY: 2 }],
  },
});

const labelToneStyles = StyleSheet.create({
  accent: {
    color: colors.accentPressed,
  },
  muted: {
    color: colors.textMuted,
  },
  warning: {
    color: '#B45309',
  },
});
