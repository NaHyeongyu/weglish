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
    meaning: "A lucky discovery made by chance.",
    example: "Finding that quiet cafe was pure serendipity."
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
  let entry: WordEntry

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text("TODAY")
        .font(.caption2)
        .fontWeight(.bold)
        .foregroundStyle(Color(red: 0.33, green: 0.39, blue: 0.35))
      Text(entry.word)
        .font(.title2)
        .fontWeight(.bold)
        .foregroundStyle(Color(red: 0.09, green: 0.13, blue: 0.10))
      Text(entry.pronunciation)
        .font(.caption)
        .foregroundStyle(Color(red: 0.33, green: 0.39, blue: 0.35))
      Text(entry.meaning)
        .font(.footnote)
        .foregroundStyle(Color(red: 0.13, green: 0.20, blue: 0.16))
        .lineLimit(2)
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
    StaticConfiguration(kind: kind, provider: WordProvider()) { entry in
      OneDayOneWordWidgetView(entry: entry)
    }
    .configurationDisplayName("One Day One Word")
    .description("Shows today's English word.")
    .supportedFamilies([.systemSmall, .systemMedium])
  }
}

private extension View {
  @ViewBuilder
  func widgetCardBackground() -> some View {
    if #available(iOSApplicationExtension 17.0, *) {
      containerBackground(Color(red: 0.96, green: 0.98, blue: 0.94), for: .widget)
    } else {
      background(Color(red: 0.96, green: 0.98, blue: 0.94))
    }
  }
}
