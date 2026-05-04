import { NativeModules } from 'react-native';

export type WidgetDataPayload = {
  category: string;
  dateLabel: string;
  example: string;
  exampleMeaning: string;
  meaning: string;
  phrase: string;
};

type WidgetDataModule = {
  update: (payload: Partial<WidgetDataPayload>) => Promise<void>;
};

const nativeWidgetData = NativeModules.WidgetData as
  | WidgetDataModule
  | undefined;

export async function updateWidgetData(payload: WidgetDataPayload | null) {
  if (!nativeWidgetData) {
    return;
  }

  await nativeWidgetData.update(payload ?? {});
}
