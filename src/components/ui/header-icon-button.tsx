import { Host, Icon, IconButton } from '@expo/ui/jetpack-compose';
import type { ImageSourcePropType } from 'react-native';

import { useTheme } from '@/theme';

type Props = { icon: ImageSourcePropType; label: string; onPress: () => void };

/** For a navigation header, which is outside any `Screen`. */
export function HeaderIconButton({ icon, label, onPress }: Props) {
  const { host, colors } = useTheme();
  return (
    <Host {...host} style={{ width: 48, height: 48 }}>
      <IconButton onClick={onPress}>
        <Icon source={icon} contentDescription={label} tint={colors.onSurface} />
      </IconButton>
    </Host>
  );
}
