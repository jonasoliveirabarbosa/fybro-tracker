import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

// Step 0 test build: a plain stack with the Reminder test screen and a stand-in Check-in screen.
export default function RootLayout() {
  const colorScheme = useColorScheme();
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Reminder test' }} />
        <Stack.Screen name="check-in" options={{ title: 'Check-in (stand-in)' }} />
      </Stack>
    </ThemeProvider>
  );
}
