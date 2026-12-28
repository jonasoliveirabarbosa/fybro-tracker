import '@/i18n';

import SettingsIcon from '@expo/material-symbols/settings.xml';
import { router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useTranslation } from 'react-i18next';

import { HeaderIconButton } from '@/components/ui';
import { DatabaseGate } from '@/features/startup/database-gate';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { t } = useTranslation();
  const { navigation } = useTheme();
  return (
    <ThemeProvider value={navigation}>
      <DatabaseGate>
        <Stack screenOptions={{ headerShadowVisible: false }}>
          <Stack.Screen
            name="(tabs)"
            options={{
              title: 'Fybro',
              headerRight: () => (
                <HeaderIconButton
                  icon={SettingsIcon}
                  label={t('settings.open')}
                  onPress={() => router.push('/settings')}
                />
              ),
            }}
          />
          <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
          {/* Test screens, not translated. They go away in steps 2 and 6. */}
          <Stack.Screen name="check-in" options={{ title: 'Check-in (stand-in)' }} />
          <Stack.Screen name="reminder-test" options={{ title: 'Reminder test' }} />
          <Stack.Screen name="rating-test" options={{ title: 'Rating test' }} />
        </Stack>
      </DatabaseGate>
    </ThemeProvider>
  );
}
