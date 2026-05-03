import SwiftUI
import WidgetKit

struct WordEntry: TimelineEntry {
  let date: Date
  let word: String
  let pronunciation: String
  let meaning: String
  let category: String
}

struct WordProvider: TimelineProvider {
  private let sampleEntry = WordEntry(
    date: Date(),
    word: "ask for",
    pronunciation: "ask + for + thing",
    meaning: "~을 요청하다",
    category: "Work"
  )

  func placeholder(in context: Context) -> WordEntry {
    sampleEntry
  }

  func getSnapshot(in context: Context, completion: @escaping (WordEntry) -> Void) {
    completion(sampleEntry)
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<WordEntry>) -> Void) {
    let nextRefresh = Calendar.current.date(byAdding: .day, value: 1, to: Date())
      ?? Date().addingTimeInterval(86_400)
    completion(Timeline(entries: [sampleEntry], policy: .after(nextRefresh)))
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
    VStack(alignment: .leading, spacing: 10) {
      widgetHeader

      Spacer(minLength: 4)

      Text(entry.word)
        .font(.system(size: 31, weight: .bold, design: .rounded))
        .foregroundStyle(WidgetColors.textPrimary)
        .lineLimit(2)
        .minimumScaleFactor(0.76)
        .multilineTextAlignment(.leading)

      Text(entry.meaning)
        .font(.system(.footnote, design: .rounded, weight: .semibold))
        .foregroundStyle(WidgetColors.textSecondary)
        .lineLimit(2)
        .minimumScaleFactor(0.82)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .padding(16)
    .widgetCardBackground()
  }

  private var mediumWidgetView: some View {
    HStack(alignment: .top, spacing: 16) {
      VStack(alignment: .leading, spacing: 8) {
        widgetHeader

        Text(entry.word)
          .font(.system(size: 34, weight: .bold, design: .rounded))
          .foregroundStyle(WidgetColors.textPrimary)
          .lineLimit(1)
          .minimumScaleFactor(0.7)

        Text(entry.pronunciation)
          .font(.system(.caption, design: .rounded, weight: .semibold))
          .foregroundStyle(WidgetColors.textMuted)
          .lineLimit(1)

        Text(entry.meaning)
          .font(.system(.subheadline, design: .rounded, weight: .semibold))
          .foregroundStyle(WidgetColors.textSecondary)
          .lineLimit(2)
          .padding(.top, 2)
      }

      Spacer(minLength: 0)

      VStack(alignment: .trailing, spacing: 8) {
        Text(entry.category)
          .font(.system(.caption2, design: .rounded, weight: .bold))
          .foregroundStyle(WidgetColors.accent)
          .padding(.horizontal, 8)
          .padding(.vertical, 5)
          .background(WidgetColors.accentSoft, in: Capsule())

        Spacer(minLength: 0)

        HStack(spacing: 5) {
          Text("Open")
          Image(systemName: "chevron.right")
            .font(.caption2.weight(.bold))
        }
        .font(.system(.caption, design: .rounded, weight: .bold))
        .foregroundStyle(WidgetColors.accent)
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
      Text("TODAY")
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
    HStack(spacing: 7) {
      Image(systemName: "sparkle")
        .font(.caption.weight(.bold))
      Text("TODAY")
        .font(.system(.caption2, design: .rounded, weight: .bold))
        .tracking(0.5)
    }
    .foregroundStyle(WidgetColors.accent)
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
  static let background = Color(red: 0.976, green: 0.98, blue: 0.984)
  static let textMuted = Color(red: 0.545, green: 0.584, blue: 0.631)
  static let textPrimary = Color(red: 0.098, green: 0.122, blue: 0.157)
  static let textSecondary = Color(red: 0.306, green: 0.349, blue: 0.408)
}
