package com.onedayoneword.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.actionStartActivity
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.LocalAppWidgetOptions
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.ColumnScope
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
import com.onedayoneword.R
import com.onedayoneword.MainActivity
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class WordWidget : GlanceAppWidget() {
    override val sizeMode: SizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val widgetCategory = LocalAppWidgetOptions.current
                .getInt(AppWidgetManager.OPTION_APPWIDGET_HOST_CATEGORY)
            val isKeyguardWidget =
                widgetCategory and AppWidgetProviderInfo.WIDGET_CATEGORY_KEYGUARD != 0
            val size = LocalSize.current

            WordWidgetContent(
                density = resolveWidgetDensity(size = size, isKeyguardWidget = isKeyguardWidget),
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
private fun WordWidgetContent(
    density: WidgetDensity,
    isKeyguardWidget: Boolean,
    word: WidgetWord,
) {
    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .clickable(actionStartActivity<MainActivity>())
            .appWidgetBackground()
            .background(ColorProvider(WidgetColors.Background))
            .padding(density.contentPadding),
    ) {
        when (density) {
            WidgetDensity.Micro -> MicroWidgetBody(word = word)
            WidgetDensity.Compact -> CompactWidgetBody(word = word)
            WidgetDensity.Regular -> RegularWidgetBody(isKeyguardWidget = isKeyguardWidget, word = word)
        }
    }
}

@Composable
private fun ColumnScope.RegularWidgetBody(isKeyguardWidget: Boolean, word: WidgetWord) {
    WidgetHeader(category = word.category, dateLabel = word.dateLabel)
    Spacer(modifier = GlanceModifier.height(14.dp))

    Text(
        text = word.phrase,
        style = TextStyle(
            color = ColorProvider(WidgetColors.TextPrimary),
            fontSize = 30.sp,
            fontWeight = FontWeight.Bold,
        ),
        maxLines = 2,
    )
    Spacer(modifier = GlanceModifier.height(8.dp))

    Text(
        text = word.meaning,
        style = TextStyle(
            color = ColorProvider(WidgetColors.TextSecondary),
            fontSize = if (isKeyguardWidget) 13.sp else 17.sp,
            fontWeight = FontWeight.Medium,
        ),
        maxLines = if (isKeyguardWidget) 1 else 2,
    )

    if (!isKeyguardWidget) {
        Spacer(modifier = GlanceModifier.defaultWeight())
        WidgetCta()
    }
}

@Composable
private fun ColumnScope.CompactWidgetBody(word: WidgetWord) {
    WidgetHeader(category = word.category, dateLabel = word.dateLabel, compact = true)
    Spacer(modifier = GlanceModifier.height(8.dp))

    Text(
        text = word.phrase,
        style = TextStyle(
            color = ColorProvider(WidgetColors.TextPrimary),
            fontSize = 21.sp,
            fontWeight = FontWeight.Bold,
        ),
        maxLines = 2,
    )
    Spacer(modifier = GlanceModifier.height(5.dp))

    Text(
        text = word.meaning,
        style = TextStyle(
            color = ColorProvider(WidgetColors.TextSecondary),
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
        ),
        maxLines = 1,
    )

    Spacer(modifier = GlanceModifier.defaultWeight())
    WidgetCta(compact = true)
}

@Composable
private fun ColumnScope.MicroWidgetBody(word: WidgetWord) {
    WidgetHeader(category = word.category, dateLabel = word.dateLabel, micro = true)
    Spacer(modifier = GlanceModifier.height(4.dp))

    Text(
        text = word.phrase,
        style = TextStyle(
            color = ColorProvider(WidgetColors.TextPrimary),
            fontSize = if (word.phrase.length > 18) 13.sp else 14.sp,
            fontWeight = FontWeight.Bold,
        ),
        maxLines = 2,
    )
    Spacer(modifier = GlanceModifier.height(3.dp))

    Text(
        text = word.meaning,
        style = TextStyle(
            color = ColorProvider(WidgetColors.TextSecondary),
            fontSize = 9.sp,
            fontWeight = FontWeight.Medium,
        ),
        maxLines = 1,
    )

    Spacer(modifier = GlanceModifier.defaultWeight())
    WidgetCta(micro = true)
}

private enum class WidgetDensity(val contentPadding: Dp) {
    Micro(6.dp),
    Compact(10.dp),
    Regular(12.dp),
}

private fun resolveWidgetDensity(size: DpSize, isKeyguardWidget: Boolean): WidgetDensity {
    return when {
        isKeyguardWidget || size.width < 120.dp || size.height < 92.dp -> WidgetDensity.Micro
        size.width < 170.dp || size.height < 120.dp -> WidgetDensity.Compact
        else -> WidgetDensity.Regular
    }
}

@Composable
private fun WidgetHeader(
    category: String,
    dateLabel: String,
    compact: Boolean = false,
    micro: Boolean = false,
) {
    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = dateLabel.ifBlank { formatWidgetDate() },
            modifier = GlanceModifier.defaultWeight(),
            style = TextStyle(
                color = ColorProvider(WidgetColors.TextSecondary),
                fontSize = when {
                    micro -> 8.sp
                    compact -> 12.sp
                    else -> 13.sp
                },
                fontWeight = FontWeight.Medium,
            ),
            maxLines = 1,
        )
        Spacer(modifier = GlanceModifier.width(if (micro) 3.dp else if (compact) 6.dp else 8.dp))
        Text(
            text = formatCategoryLabel(category),
            modifier = GlanceModifier
                .background(ColorProvider(WidgetColors.AccentSoft))
                .padding(
                    horizontal = when {
                        micro -> 4.dp
                        compact -> 6.dp
                        else -> 8.dp
                    },
                    vertical = when {
                        micro -> 2.dp
                        compact -> 3.dp
                        else -> 4.dp
                    },
                ),
            style = TextStyle(
                color = ColorProvider(WidgetColors.Accent),
                fontSize = when {
                    micro -> 8.sp
                    compact -> 10.sp
                    else -> 12.sp
                },
                fontWeight = FontWeight.Bold,
            ),
            maxLines = 1,
        )
    }
}

@Composable
private fun WidgetCta(compact: Boolean = false, micro: Boolean = false) {
    Row(
        modifier = GlanceModifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Spacer(modifier = GlanceModifier.defaultWeight())
        Text(
            text = "학습하기",
            style = TextStyle(
                color = ColorProvider(WidgetColors.Accent),
                fontSize = when {
                    micro -> 8.sp
                    compact -> 11.sp
                    else -> 12.sp
                },
                fontWeight = FontWeight.Bold,
            ),
            maxLines = 1,
        )
        Spacer(modifier = GlanceModifier.width(if (micro) 1.dp else 2.dp))
        Image(
            provider = ImageProvider(R.drawable.ic_chevron_right_16),
            contentDescription = null,
            modifier = GlanceModifier
                .width(if (micro) 8.dp else 10.dp)
                .height(if (micro) 8.dp else 10.dp),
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
