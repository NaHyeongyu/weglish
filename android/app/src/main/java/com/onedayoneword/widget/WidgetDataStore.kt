package com.onedayoneword.widget

import android.content.Context

data class WidgetWord(
    val phrase: String,
    val meaning: String,
    val category: String,
    val dateLabel: String,
    val example: String,
    val exampleMeaning: String,
)

object WidgetDataStore {
    private const val PREFS_NAME = "weglish_widget_data"
    private const val KEY_PHRASE = "phrase"
    private const val KEY_MEANING = "meaning"
    private const val KEY_CATEGORY = "category"
    private const val KEY_DATE_LABEL = "dateLabel"
    private const val KEY_EXAMPLE = "example"
    private const val KEY_EXAMPLE_MEANING = "exampleMeaning"

    private val fallbackWord = WidgetWord(
        phrase = "오늘 표현 준비 중",
        meaning = "앱을 열면 오늘 표현이 표시돼요.",
        category = "Weglish",
        dateLabel = "",
        example = "",
        exampleMeaning = "",
    )

    fun load(context: Context): WidgetWord {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val phrase = prefs.getString(KEY_PHRASE, null)?.trim().orEmpty()

        if (phrase.isEmpty()) {
            return fallbackWord
        }

        return WidgetWord(
            phrase = phrase,
            meaning = prefs.getString(KEY_MEANING, null).orEmpty(),
            category = prefs.getString(KEY_CATEGORY, null).orEmpty(),
            dateLabel = prefs.getString(KEY_DATE_LABEL, null).orEmpty(),
            example = prefs.getString(KEY_EXAMPLE, null).orEmpty(),
            exampleMeaning = prefs.getString(KEY_EXAMPLE_MEANING, null).orEmpty(),
        )
    }

    fun save(context: Context, word: WidgetWord?) {
        val editor = context
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()

        if (word == null || word.phrase.trim().isEmpty()) {
            editor.clear().apply()
            return
        }

        editor
            .putString(KEY_PHRASE, word.phrase)
            .putString(KEY_MEANING, word.meaning)
            .putString(KEY_CATEGORY, word.category)
            .putString(KEY_DATE_LABEL, word.dateLabel)
            .putString(KEY_EXAMPLE, word.example)
            .putString(KEY_EXAMPLE_MEANING, word.exampleMeaning)
            .apply()
    }
}
