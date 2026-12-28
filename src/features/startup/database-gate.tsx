import * as SplashScreen from 'expo-splash-screen';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Screen, Text } from '@/components/ui';
import { initDatabase } from '@/db/database';
import { useTheme } from '@/theme';

/** Shows the app once the database is ready. If it can't be opened, explains that and resets nothing. */
export function DatabaseGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const open = useCallback(
    () =>
      initDatabase().then(
        () => setStatus('ready'),
        (error: unknown) => {
          console.error('Could not open the database', error);
          setStatus('failed');
        },
      ),
    [],
  );

  useEffect(() => {
    open();
  }, [open]);

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hideAsync();
  }, [status]);

  if (status === 'loading') return null;
  if (status === 'failed') return <DatabaseError onRetry={open} />;
  return children;
}

function DatabaseError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: colors.background }]}
    >
      <Screen>
        <Text variant="title">{t('databaseError.title')}</Text>
        <Text>{t('databaseError.body')}</Text>
        <Text>{t('databaseError.advice')}</Text>
        <Button label={t('databaseError.retry')} onPress={onRetry} />
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
