import SwiftUI
import WidgetKit

struct WordEntry: TimelineEntry {
  let date: Date
  let dateLabel: String
  let word: String
  let meaning: String
  let category: String
}

struct WordProvider: TimelineProvider {
  func placeholder(in context: Context) -> WordEntry {
    WidgetDataStore.fallbackEntry
  }

  func getSnapshot(in context: Context, completion: @escaping (WordEntry) -> Void) {
    completion(WidgetDataStore.loadEntry())
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<WordEntry>) -> Void) {
    let nextRefresh = Calendar.current.date(byAdding: .day, value: 1, to: Date())
      ?? Date().addingTimeInterval(86_400)
    completion(Timeline(entries: [WidgetDataStore.loadEntry()], policy: .after(nextRefresh)))
  }
}

struct OneDayOneWordWidgetView: View {
  @Environment(\.widgetFamily) private var family

  let entry: WordEntry

  var body: some View {
    switch family {
    case .accessoryInline:
      Text("\(entry.word) · \(entry.meaning)")
        .font(.caption)
        .widgetAccentable()
    case .accessoryCircular:
      circularAccessoryView
    case .accessoryRectangular:
      rectangularAccessoryView
    case .systemMedium:
      mediumWidgetView
    default:
      smallWidgetView
    }
  }

  private var smallWidgetView: some View {
    GeometryReader { proxy in
      let isTight = proxy.size.width < 150 || proxy.size.height < 150

      VStack(alignment: .leading, spacing: 0) {
        widgetHeader(
          dateSize: isTight ? 10 : 13,
          chipSize: isTight ? 9 : 11,
          showCalendar: !isTight,
          chipHorizontalPadding: isTight ? 5 : 7,
          chipVerticalPadding: isTight ? 2 : 4
        )

        Spacer(minLength: isTight ? 5 : 10)

        wordBlock(
          titleSize: isTight ? 20 : 28,
          meaningSize: isTight ? .caption2 : .footnote,
          titleLineLimit: 2,
          spacing: isTight ? 4 : 8,
          meaningLineLimit: isTight ? 1 : 2
        )

        Spacer(minLength: 0)

        ctaLabel(compact: isTight)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      .padding(isTight ? 8 : 13)
    }
    .widgetCardBackground()
  }

  private var mediumWidgetView: some View {
    VStack(alignment: .leading, spacing: 0) {
      widgetHeader()

      Spacer(minLength: 12)

      wordBlock(
        titleSize: 36,
        meaningSize: .headline,
        titleLineLimit: 2,
        spacing: 10
      )

      Spacer(minLength: 0)

      ctaLabel()
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .padding(14)
    .widgetCardBackground()
  }

  private var circularAccessoryView: some View {
    ZStack {
      Circle()
        .fill(WidgetColors.accentSoft)
      Text(String(entry.word.prefix(1)).uppercased())
        .font(.system(.title3, design: .rounded, weight: .bold))
        .foregroundStyle(WidgetColors.accent)
    }
    .widgetAccentable()
  }

  private var rectangularAccessoryView: some View {
    VStack(alignment: .leading, spacing: 3) {
      Text(formattedDate)
        .font(.caption2.weight(.bold))
        .foregroundStyle(WidgetColors.accent)
      Text(entry.word)
        .font(.headline.weight(.bold))
        .lineLimit(1)
      Text(entry.meaning)
        .font(.caption2)
        .foregroundStyle(.secondary)
        .lineLimit(1)
    }
    .widgetAccentable()
  }

  private func widgetHeader(
    dateSize: CGFloat = 12,
    chipSize: CGFloat = 11,
    showCalendar: Bool = true,
    chipHorizontalPadding: CGFloat = 7,
    chipVerticalPadding: CGFloat = 4
  ) -> some View {
    HStack(alignment: .center, spacing: 8) {
      HStack(spacing: showCalendar ? 5 : 0) {
        if showCalendar {
          Image(systemName: "calendar")
            .font(.system(size: dateSize, weight: .semibold))
        }
        Text(formattedDate)
          .font(.system(size: dateSize, weight: .semibold, design: .rounded))
      }
      .foregroundStyle(WidgetColors.textSecondary)

      Spacer(minLength: 0)

      categoryChip(
        fontSize: chipSize,
        horizontalPadding: chipHorizontalPadding,
        verticalPadding: chipVerticalPadding
      )
    }
  }

  private func wordBlock(
    titleSize: CGFloat,
    meaningSize: Font.TextStyle,
    titleLineLimit: Int,
    spacing: CGFloat = 8,
    meaningLineLimit: Int = 2
  ) -> some View {
    VStack(alignment: .leading, spacing: spacing) {
      Text(entry.word)
        .font(.system(size: titleSize, weight: .bold, design: .rounded))
        .foregroundStyle(WidgetColors.textPrimary)
        .lineLimit(titleLineLimit)
        .minimumScaleFactor(0.68)
        .multilineTextAlignment(.leading)

      Text(entry.meaning)
        .font(.system(meaningSize, design: .rounded, weight: .semibold))
        .foregroundStyle(WidgetColors.textSecondary)
        .lineLimit(meaningLineLimit)
        .minimumScaleFactor(0.82)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  private func ctaLabel(compact: Bool = false) -> some View {
    HStack {
      Spacer(minLength: 0)
      HStack(spacing: compact ? 2 : 3) {
        Text("학습하기")
        Image(systemName: "chevron.right")
      }
      .font(.system(size: compact ? 9 : 11, weight: .bold, design: .rounded))
      .foregroundStyle(WidgetColors.accent)
      .lineLimit(1)
    }
  }

  private func categoryChip(
    fontSize: CGFloat,
    horizontalPadding: CGFloat,
    verticalPadding: CGFloat
  ) -> some View {
    Text(categoryLabel)
      .font(.system(size: fontSize, weight: .bold, design: .rounded))
      .foregroundStyle(WidgetColors.accent)
      .lineLimit(1)
      .minimumScaleFactor(0.8)
      .padding(.horizontal, horizontalPadding)
      .padding(.vertical, verticalPadding)
      .background(WidgetColors.accentSoft, in: Capsule())
  }

  private var categoryLabel: String {
    switch entry.category {
    case "Basic":
      return "왕초보용"
    default:
      return entry.category
    }
  }

  private var formattedDate: String {
    if !entry.dateLabel.trimmed.isEmpty {
      return entry.dateLabel
    }

    let formatter = DateFormatter()
    formatter.locale = Locale(identifier: "ko_KR")
    formatter.dateFormat = "M월 d일"
    return formatter.string(from: entry.date)
  }
}

@main
struct OneDayOneWordWidget: Widget {
  let kind = "OneDayOneWordWidget"

  var body: some WidgetConfiguration {
    baseConfiguration
      .supportedFamilies([
        .systemSmall,
        .systemMedium,
        .accessoryInline,
        .accessoryCircular,
        .accessoryRectangular,
      ])
  }

  private var baseConfiguration: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: WordProvider()) { entry in
      OneDayOneWordWidgetView(entry: entry)
    }
      .configurationDisplayName("위글리시")
      .description("오늘의 영어 표현을 홈 화면과 잠금 화면에서 보여줍니다.")
  }
}

private extension View {
  @ViewBuilder
  func widgetCardBackground() -> some View {
    if #available(iOSApplicationExtension 17.0, *) {
      containerBackground(for: .widget) {
        WidgetColors.background
      }
    } else {
      background(WidgetColors.background)
    }
  }
}

private enum WidgetColors {
  static let accent = Color(red: 0.0, green: 0.392, blue: 1.0)
  static let accentSoft = Color(red: 0.91, green: 0.956, blue: 1.0)
  static let background = Color.white
  static let surfaceMuted = Color(red: 0.976, green: 0.98, blue: 0.984)
  static let textMuted = Color(red: 0.545, green: 0.584, blue: 0.631)
  static let textPrimary = Color(red: 0.098, green: 0.122, blue: 0.157)
  static let textSecondary = Color(red: 0.306, green: 0.349, blue: 0.408)
}

private enum WidgetDataStore {
  static let fallbackEntry = WordEntry(
    date: Date(),
    dateLabel: "",
    word: "오늘 표현 준비 중",
    meaning: "앱을 열면 오늘 표현이 표시돼요.",
    category: "Weglish"
  )

  private static let suiteName = "group.com.onedayoneword"

  static func loadEntry() -> WordEntry {
    guard let defaults = UserDefaults(suiteName: suiteName),
          let word = defaults.string(forKey: WidgetDataKey.phrase.rawValue)?.trimmed,
          !word.isEmpty
    else {
      return fallbackEntry
    }

    return WordEntry(
      date: Date(),
      dateLabel: defaults.string(forKey: WidgetDataKey.dateLabel.rawValue)?.trimmed ?? "",
      word: word,
      meaning: defaults.string(forKey: WidgetDataKey.meaning.rawValue)?.trimmed ?? "",
      category: defaults.string(forKey: WidgetDataKey.category.rawValue)?.trimmed ?? ""
    )
  }
}

private enum WidgetDataKey: String {
  case phrase
  case meaning
  case category
  case dateLabel
}

private extension String {
  var trimmed: String {
    trimmingCharacters(in: .whitespacesAndNewlines)
  }
}
