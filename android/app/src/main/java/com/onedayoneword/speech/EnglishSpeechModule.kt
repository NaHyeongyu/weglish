package com.onedayoneword.speech

import android.speech.tts.TextToSpeech
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.util.Locale

class EnglishSpeechModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext), TextToSpeech.OnInitListener {

  private var isReady = false
  private var pendingPromise: Promise? = null
  private var pendingText: String? = null
  private var textToSpeech: TextToSpeech? = TextToSpeech(reactContext, this)

  override fun getName(): String = "EnglishSpeech"

  override fun onInit(status: Int) {
    if (status != TextToSpeech.SUCCESS) {
      pendingPromise?.reject("speech_unavailable", "English speech is not available.")
      clearPendingSpeech()
      return
    }

    isReady = true
    textToSpeech?.language = Locale.US
    val text = pendingText
    val promise = pendingPromise
    clearPendingSpeech()

    if (text != null && promise != null) {
      speakNow(text, promise)
    }
  }

  @ReactMethod
  fun speak(text: String, promise: Promise) {
    val trimmedText = text.trim()

    if (trimmedText.isEmpty()) {
      promise.resolve(null)
      return
    }

    if (!isReady) {
      pendingPromise?.reject("speech_interrupted", "Another speech request replaced this one.")
      pendingText = trimmedText
      pendingPromise = promise
      return
    }

    speakNow(trimmedText, promise)
  }

  @ReactMethod
  fun stop(promise: Promise) {
    textToSpeech?.stop()
    promise.resolve(null)
  }

  override fun invalidate() {
    textToSpeech?.stop()
    textToSpeech?.shutdown()
    textToSpeech = null
    isReady = false
    clearPendingSpeech()
    super.invalidate()
  }

  private fun speakNow(text: String, promise: Promise) {
    textToSpeech?.stop()
    val result =
        textToSpeech?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "weglish-${System.nanoTime()}")

    if (result == TextToSpeech.ERROR || result == null) {
      promise.reject("speech_failed", "English speech could not be started.")
      return
    }

    promise.resolve(null)
  }

  private fun clearPendingSpeech() {
    pendingText = null
    pendingPromise = null
  }
}
