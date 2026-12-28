import { Column, Host } from '@expo/ui/jetpack-compose';
import { fillMaxSize, padding, verticalScroll } from '@expo/ui/jetpack-compose/modifiers';
import type { ReactNode } from 'react';

import { useTheme } from '@/theme';

/** A scrolling screen. The other components in this folder must be inside one. */
export function Screen({ children }: { children: ReactNode }) {
  const { host, colors } = useTheme();
  return (
    <Host {...host} style={{ flex: 1, backgroundColor: colors.background }}>
      <Column
        verticalArrangement={{ spacedBy: 16 }}
        modifiers={[fillMaxSize(), verticalScroll(), padding(16, 16, 16, 32)]}
      >
        {children}
      </Column>
    </Host>
  );
}
