import type { ComponentProps } from 'react';

import { AppText } from './AppText';

type AppTextProps = ComponentProps<typeof AppText>;

type CopyableTextProps = Omit<
  AppTextProps,
  | 'accessibilityHint'
  | 'accessibilityRole'
  | 'children'
  | 'onLongPress'
  | 'onPress'
> & {
  children: string;
  copyValue?: string;
  onCopyText: (text: string) => void;
};

export function CopyableText({
  children,
  copyValue,
  onCopyText,
  ...textProps
}: CopyableTextProps) {
  const textToCopy = copyValue ?? children;
  const handleCopy = () => {
    onCopyText(textToCopy);
  };

  return (
    <AppText
      accessibilityHint="누르면 텍스트를 복사합니다."
      accessibilityRole="button"
      onLongPress={handleCopy}
      onPress={handleCopy}
      selectable
      {...textProps}
    >
      {children}
    </AppText>
  );
}
