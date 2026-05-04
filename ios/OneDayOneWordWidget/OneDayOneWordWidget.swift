import SwiftUI
import WidgetKit

struct WordEntry: TimelineEntry {
  let date: Date
  let dateLabel: String
  let word: String
  let meaning: String
  let category: String
  let example: String
  let exampleMeaning: String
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
    VStack(alignment: .leading, spacing: 0) {
      widgetHeader

      Spacer(minLength: 12)

      Text(entry.word)
        .font(.system(size: 29, weight: .bold, design: .rounded))
        .foregroundStyle(WidgetColors.textPrimary)
        .lineLimit(2)
        .minimumScaleFactor(0.72)
        .multilineTextAlignment(.leading)

      Spacer(minLength: 7)

      Text(entry.meaning)
        .font(.system(.footnote, design: .rounded, weight: .semibold))
        .foregroundStyle(WidgetColors.textSecondary)
        .lineLimit(2)
        .minimumScaleFactor(0.82)

      Spacer(minLength: 0)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .padding(16)
    .widgetCardBackground()
  }

  private var mediumWidgetView: some View {
    VStack(alignment: .leading, spacing: 12) {
      widgetHeader

      VStack(alignment: .leading, spacing: 7) {
        Text(entry.word)
          .font(.system(size: 31, weight: .bold, design: .rounded))
          .foregroundStyle(WidgetColors.textPrimary)
          .lineLimit(1)
          .minimumScaleFactor(0.68)

        Text(entry.meaning)
          .font(.system(.subheadline, design: .rounded, weight: .semibold))
          .foregroundStyle(WidgetColors.textSecondary)
          .lineLimit(2)
          .minimumScaleFactor(0.82)
      }

      if !entry.example.trimmed.isEmpty {
        VStack(alignment: .leading, spacing: 5) {
          HStack(spacing: 5) {
            Circle()
              .fill(WidgetColors.accent)
              .frame(width: 5, height: 5)
            Text("Example")
              .font(.system(.caption2, design: .rounded, weight: .bold))
              .foregroundStyle(WidgetColors.accent)
          }
          Text(entry.example)
            .font(.system(.subheadline, design: .rounded, weight: .bold))
            .foregroundStyle(WidgetColors.textPrimary)
            .lineLimit(2)

          Text(entry.exampleMeaning)
            .font(.system(.caption, design: .rounded, weight: .medium))
            .foregroundStyle(WidgetColors.textMuted)
            .lineLimit(1)
        }
        .padding(12)
        .background(WidgetColors.surfaceMuted, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
      }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .padding(18)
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

  private var widgetHeader: some View {
    HStack(alignment: .center, spacing: 8) {
      HStack(spacing: 5) {
        Image(systemName: "calendar")
          .font(.caption2.weight(.semibold))
        Text(formattedDate)
          .font(.system(.caption2, design: .rounded, weight: .semibold))
      }
      .foregroundStyle(WidgetColors.textSecondary)

      Spacer(minLength: 0)

      categoryChip
    }
  }

  private var categoryChip: some View {
    Text(categoryLabel)
      .font(.system(.caption2, design: .rounded, weight: .bold))
      .foregroundStyle(WidgetColors.accent)
      .lineLimit(1)
      .padding(.horizontal, 8)
      .padding(.vertical, 5)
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
    category: "Weglish",
    example: "",
    exampleMeaning: ""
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
      category: defaults.string(forKey: WidgetDataKey.category.rawValue)?.trimmed ?? "",
      example: defaults.string(forKey: WidgetDataKey.example.rawValue)?.trimmed ?? "",
      exampleMeaning: defaults.string(forKey: WidgetDataKey.exampleMeaning.rawValue)?.trimmed ?? ""
    )
  }
}

private enum WidgetDataKey: String {
  case phrase
  case meaning
  case category
  case dateLabel
  case example
  case exampleMeaning
}

private extension String {
  var trimmed: String {
    trimmingCharacters(in: .whitespacesAndNewlines)
  }
}
