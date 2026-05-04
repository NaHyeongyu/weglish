import Foundation
import React
import WidgetKit

@objc(WidgetData)
final class WidgetData: NSObject {
  private let suiteName = "group.com.onedayoneword"
  private let widgetKind = "OneDayOneWordWidget"

  @objc
  static func requiresMainQueueSetup() -> Bool {
    false
  }

  @objc(update:resolver:rejecter:)
  func update(
    _ payload: NSDictionary,
    resolver resolve: RCTPromiseResolveBlock,
    rejecter reject: RCTPromiseRejectBlock
  ) {
    guard let defaults = UserDefaults(suiteName: suiteName) else {
      reject("E_WIDGET_DATA_STORE", "Unable to open widget data store.", nil)
      return
    }

    let phrase = normalizedString(payload["phrase"])

    if phrase.isEmpty {
      WidgetDataKeys.allCases.forEach { key in
        defaults.removeObject(forKey: key.rawValue)
      }
    } else {
      defaults.set(phrase, forKey: WidgetDataKeys.phrase.rawValue)
      defaults.set(normalizedString(payload["meaning"]), forKey: WidgetDataKeys.meaning.rawValue)
      defaults.set(normalizedString(payload["category"]), forKey: WidgetDataKeys.category.rawValue)
      defaults.set(normalizedString(payload["dateLabel"]), forKey: WidgetDataKeys.dateLabel.rawValue)
      defaults.set(normalizedString(payload["example"]), forKey: WidgetDataKeys.example.rawValue)
      defaults.set(normalizedString(payload["exampleMeaning"]), forKey: WidgetDataKeys.exampleMeaning.rawValue)
    }

    defaults.synchronize()
    WidgetCenter.shared.reloadTimelines(ofKind: widgetKind)
    resolve(nil)
  }

  private func normalizedString(_ value: Any?) -> String {
    guard let value = value as? String else {
      return ""
    }

    return value.trimmingCharacters(in: .whitespacesAndNewlines)
  }
}

private enum WidgetDataKeys: String, CaseIterable {
  case phrase
  case meaning
  case category
  case dateLabel
  case example
  case exampleMeaning
}
