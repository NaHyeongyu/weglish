package com.onedayoneword.widget

import androidx.glance.appwidget.updateAll
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class WidgetDataModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {
    private val widgetUpdateScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    override fun getName(): String = "WidgetData"

    @ReactMethod
    fun update(payload: ReadableMap, promise: Promise) {
        try {
            WidgetDataStore.save(reactContext, payload.toWidgetWordOrNull())

            widgetUpdateScope.launch {
                WordWidget().updateAll(reactContext)
            }

            promise.resolve(null)
        } catch (error: Exception) {
            promise.reject("E_WIDGET_DATA_UPDATE", "Unable to update widget data.", error)
        }
    }
}

private fun ReadableMap.toWidgetWordOrNull(): WidgetWord? {
    val phrase = getTrimmedString("phrase")

    if (phrase.isEmpty()) {
        return null
    }

    return WidgetWord(
        phrase = phrase,
        meaning = getTrimmedString("meaning"),
        category = getTrimmedString("category"),
        dateLabel = getTrimmedString("dateLabel"),
        example = getTrimmedString("example"),
        exampleMeaning = getTrimmedString("exampleMeaning"),
    )
}

private fun ReadableMap.getTrimmedString(key: String): String {
    if (!hasKey(key) || isNull(key)) {
        return ""
    }

    return getString(key)?.trim().orEmpty()
}
