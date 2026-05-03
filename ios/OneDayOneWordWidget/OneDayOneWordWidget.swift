import SwiftUI
import WidgetKit

struct WordEntry: TimelineEntry {
  let date: Date
  let word: String
  let pronunciation: String
  let meaning: String
  let example: String
}

struct WordProvider: TimelineProvider {
  private let sampleEntry = WordEntry(
    date: Date(),
    word: "Serendipity",
    pronunciation: "/ser-uhn-DIP-i-tee/",
    meaning: "A pleasant discovery that happens by chance.",
    example: "Finding that tiny coffee shop on a rainy morning was pure serendipity."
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
      Text("\(entry.word): \(entry.meaning)")
        .font(.caption)
        .widgetAccentable()
    case .accessoryCircular:
      VStack(spacing: 2) {
        Text(String(entry.word.prefix(1)))
          .font(.title3)
          .fontWeight(.bold)
        Text("Word")
          .font(.caption2)
      }
      .widgetAccentable()
    case .accessoryRectangular:
      VStack(alignment: .leading, spacing: 3) {
        Text(entry.word)
          .font(.headline)
          .fontWeight(.semibold)
        Text(entry.meaning)
          .font(.caption2)
          .lineLimit(2)
      }
      .widgetAccentable()
    case .systemMedium:
      systemWidgetView(includeExample: true)
    default:
      systemWidgetView(includeExample: false)
    }
  }

  private func systemWidgetView(includeExample: Bool) -> some View {
    VStack(alignment: .leading, spacing: 6) {
      Text("TODAY")
        .font(.caption2)
        .fontWeight(.bold)
        .foregroundStyle(WidgetColors.accent)
      Text(entry.word)
        .font(.title2)
        .fontWeight(.bold)
        .foregroundStyle(WidgetColors.textPrimary)
      Text(entry.pronunciation)
        .font(.caption)
        .foregroundStyle(WidgetColors.textMuted)
      Text(entry.meaning)
        .font(.footnote)
        .foregroundStyle(WidgetColors.textSecondary)
        .lineLimit(2)
      if includeExample {
        Text(entry.example)
          .font(.caption2)
          .foregroundStyle(WidgetColors.textMuted)
          .lineLimit(2)
          .padding(.top, 2)
      }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .padding()
    .widgetCardBackground()
  }
}

@main
struct OneDayOneWordWidget: Widget {
  let kind = "OneDayOneWordWidget"

  var body: some WidgetConfiguration {
    if #available(iOSApplicationExtension 16.0, *) {
      baseConfiguration
        .supportedFamilies([
          .systemSmall,
          .systemMedium,
          .accessoryInline,
          .accessoryCircular,
          .accessoryRectangular,
        ])
    } else {
      baseConfiguration
        .supportedFamilies([.systemSmall, .systemMedium])
    }
  }

  private var baseConfiguration: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: WordProvider()) { entry in
      OneDayOneWordWidgetView(entry: entry)
    }
      .configurationDisplayName("One Day One Word")
      .description("Shows today's English word.")
  }
}

private extension View {
  @ViewBuilder
  func widgetCardBackground() -> some View {
    if #available(iOSApplicationExtension 17.0, *) {
      containerBackground(WidgetColors.background, for: .widget)
    } else {
      background(WidgetColors.background)
    }
  }
}

private enum WidgetColors {
  static let accent = Color(red: 0.0, green: 0.392, blue: 1.0)
  static let background = Color(red: 0.976, green: 0.98, blue: 0.984)
  static let textMuted = Color(red: 0.545, green: 0.584, blue: 0.631)
  static let textPrimary = Color(red: 0.098, green: 0.122, blue: 0.157)
  static let textSecondary = Color(red: 0.306, green: 0.349, blue: 0.408)
}
