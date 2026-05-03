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
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider

class WordWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val widgetCategory = LocalAppWidgetOptions.current
                .getInt(AppWidgetManager.OPTION_APPWIDGET_HOST_CATEGORY)
            val isKeyguardWidget =
                widgetCategory and AppWidgetProviderInfo.WIDGET_CATEGORY_KEYGUARD != 0

            WordWidgetContent(isKeyguardWidget = isKeyguardWidget)
        }
    }
}

class WordWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = WordWidget()
}

@Composable
private fun WordWidgetContent(isKeyguardWidget: Boolean) {
    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .appWidgetBackground()
            .background(ColorProvider(Color(0xFFF3F7EF)))
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = "TODAY",
            style = TextStyle(
                color = ColorProvider(Color(0xFF53635A)),
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
            ),
            maxLines = 1,
        )
        Spacer(modifier = GlanceModifier.height(6.dp))
        Text(
            text = "Serendipity",
            style = TextStyle(
                color = ColorProvider(Color(0xFF162119)),
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
            ),
            maxLines = 1,
        )
        if (!isKeyguardWidget) {
            Text(
                text = "/ser-uhn-DIP-i-tee/",
                style = TextStyle(
                    color = ColorProvider(Color(0xFF53635A)),
                    fontSize = 12.sp,
                ),
                maxLines = 1,
            )
        }
        Text(
            text = "A pleasant discovery that happens by chance.",
            style = TextStyle(
                color = ColorProvider(Color(0xFF203428)),
                fontSize = 14.sp,
            ),
            maxLines = 2,
        )
    }
}
