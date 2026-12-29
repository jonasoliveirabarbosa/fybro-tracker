import { Text as ComposeText, useMaterialColors } from '@expo/ui/jetpack-compose';

const TYPOGRAPHY = {
  title: 'headlineSmall',
  heading: 'titleMedium',
  body: 'bodyLarge',
  hint: 'bodyMedium',
} as const;

type Props = { children: string; variant?: keyof typeof TYPOGRAPHY };

export function Text({ children, variant = 'body' }: Props) {
  const colors = useMaterialColors();
  return (
    <ComposeText
      color={variant === 'hint' ? colors.onSurfaceVariant : colors.onSurface}
      style={{ typography: TYPOGRAPHY[variant] }}
    >
      {children}
    </ComposeText>
  );
}
