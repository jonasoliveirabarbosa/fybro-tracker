import { Button as ComposeButton, Text } from '@expo/ui/jetpack-compose';
import { defaultMinSize, fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';

type Props = { label: string; onPress: () => void };

export function Button({ label, onPress }: Props) {
  return (
    <ComposeButton
      onClick={onPress}
      modifiers={[fillMaxWidth(), defaultMinSize({ minHeight: 56 })]}
    >
      <Text style={{ typography: 'titleMedium' }}>{label}</Text>
    </ComposeButton>
  );
}
