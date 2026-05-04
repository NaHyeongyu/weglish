import { NativeModules } from 'react-native';

type EnglishSpeechModule = {
  speak: (text: string) => Promise<void>;
  stop: () => Promise<void>;
};

const nativeEnglishSpeech = NativeModules.EnglishSpeech as
  | EnglishSpeechModule
  | undefined;

export async function speakEnglish(text: string) {
  const trimmedText = text.trim();

  if (!trimmedText) {
    return;
  }

  if (!nativeEnglishSpeech) {
    throw new Error('English speech is not available on this device.');
  }

  await nativeEnglishSpeech.speak(trimmedText);
}

export async function stopEnglishSpeech() {
  await nativeEnglishSpeech?.stop();
}
