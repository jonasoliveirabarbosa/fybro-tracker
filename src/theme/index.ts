import { type MaterialColors, useMaterialColors } from '@expo/ui/jetpack-compose';
import { DarkTheme, DefaultTheme } from 'expo-router';
import { useColorScheme } from 'react-native';

/** Calm teal. Material generates the light and dark palettes from it. */
export const SEED_COLOR = '#1F6660';

// Off-white and dark grey, because pure white and black can be uncomfortable for sensitive eyes.
export const BACKGROUNDS = {
  light: { background: '#F7F6F2FF', surface: '#F7F6F2FF' },
  dark: { background: '#141A19FF', surface: '#141A19FF' },
} as const satisfies Record<string, Partial<MaterialColors>>;

/** Follows the phone's light or dark setting. */
export function useTheme() {
  const scheme: 'light' | 'dark' = useColorScheme() === 'dark' ? 'dark' : 'light';
  const palette = useMaterialColors({ colorScheme: scheme, seedColor: SEED_COLOR });
  const colors: MaterialColors = { ...palette, ...BACKGROUNDS[scheme] };
  return {
    colors,
    /** Props for an Expo UI `Host`. */
    host: { colorScheme: scheme, seedColor: SEED_COLOR, colorOverrides: BACKGROUNDS[scheme] },
    navigation: {
      ...(scheme === 'dark' ? DarkTheme : DefaultTheme),
      colors: {
        primary: colors.primary,
        background: colors.background,
        card: colors.background,
        text: colors.onSurface,
        border: colors.outlineVariant,
        notification: colors.error,
      },
    },
  };
}
