import { Column, Host } from '@expo/ui/jetpack-compose';
import { fillMaxSize, padding, verticalScroll } from '@expo/ui/jetpack-compose/modifiers';
import type { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** A scrolling screen. The other components in this folder must be inside one. */
export function Screen({ children }: { children: ReactNode }) {
  const { host, colors } = useTheme();
  // Keeps the end of the screen clear of the system navigation bar.
  const { bottom } = useSafeAreaInsets();
  return (
    <Host {...host} style={{ flex: 1, backgroundColor: colors.background }}>
      <Column
        verticalArrangement={{ spacedBy: 16 }}
        modifiers={[fillMaxSize(), verticalScroll(), padding(16, 16, 16, 32 + bottom)]}
      >
        {children}
      </Column>
    </Host>
  );
}
