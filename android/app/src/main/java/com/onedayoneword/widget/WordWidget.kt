package com.onedayoneword.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.LocalAppWidgetOptions
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class WordWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val widgetCategory = LocalAppWidgetOptions.current
                .getInt(AppWidgetManager.OPTION_APPWIDGET_HOST_CATEGORY)
            val isKeyguardWidget =
                widgetCategory and AppWidgetProviderInfo.WIDGET_CATEGORY_KEYGUARD != 0

            WordWidgetContent(
                isKeyguardWidget = isKeyguardWidget,
                word = WidgetDataStore.load(context),
            )
        }
    }
}

class WordWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = WordWidget()
}

@Composable
private fun WordWidgetContent(isKeyguardWidget: Boolean, word: WidgetWord) {
    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .appWidgetBackground()
            .background(ColorProvider(WidgetColors.Background))
            .padding(16.dp),
    ) {
        WidgetHeader(category = word.category, dateLabel = word.dateLabel)
        Spacer(modifier = GlanceModifier.height(12.dp))

        Text(
            text = word.phrase,
            style = TextStyle(
                color = ColorProvider(WidgetColors.TextPrimary),
                fontSize = 25.sp,
                fontWeight = FontWeight.Bold,
            ),
            maxLines = 2,
        )
        Spacer(modifier = GlanceModifier.height(7.dp))

        if (!isKeyguardWidget) {
            Text(
                text = word.meaning,
                style = TextStyle(
                    color = ColorProvider(WidgetColors.TextSecondary),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium,
                ),
                maxLines = 2,
            )
        } else {
            Text(
                text = word.meaning,
                style = TextStyle(
                    color = ColorProvider(WidgetColors.TextSecondary),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                ),
                maxLines = 1,
            )
        }
    }
}

@Composable
private fun WidgetHeader(category: String, dateLabel: String) {
    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = dateLabel.ifBlank { formatWidgetDate() },
            modifier = GlanceModifier.defaultWeight(),
            style = TextStyle(
                color = ColorProvider(WidgetColors.TextSecondary),
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
            ),
            maxLines = 1,
        )
        Spacer(modifier = GlanceModifier.width(8.dp))
        Text(
            text = formatCategoryLabel(category),
            modifier = GlanceModifier
                .background(ColorProvider(WidgetColors.AccentSoft))
                .padding(horizontal = 8.dp, vertical = 4.dp),
            style = TextStyle(
                color = ColorProvider(WidgetColors.Accent),
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
            ),
            maxLines = 1,
        )
    }
}

private fun formatWidgetDate(): String =
    SimpleDateFormat("M월 d일", Locale.KOREA).format(Date())

private fun formatCategoryLabel(category: String): String =
    when (category) {
        "Basic" -> "왕초보용"
        else -> category
    }

private object WidgetColors {
    val Accent = Color(0xFF0064FF)
    val AccentSoft = Color(0xFFE8F3FF)
    val Background = Color(0xFFFFFFFF)
    val TextPrimary = Color(0xFF191F28)
    val TextSecondary = Color(0xFF4E5968)
}
