import { NativeTabs } from 'expo-router/native-tabs';
import { useTranslation } from 'react-i18next';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    // The tab bar already keeps screens clear of the system navigation bar.
    <SafeAreaInsetsContext.Provider value={{ ...insets, bottom: 0 }}>
      <NativeTabs
        backgroundColor={colors.surfaceContainer}
        indicatorColor={colors.secondaryContainer}
        iconColor={{ default: colors.onSurfaceVariant, selected: colors.onSecondaryContainer }}
        labelStyle={{
          default: { color: colors.onSurfaceVariant },
          selected: { color: colors.onSurface },
        }}
      >
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>{t('tabs.today')}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon md="today" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="history">
          <NativeTabs.Trigger.Label>{t('tabs.history')}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon md="calendar_month" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="report">
          <NativeTabs.Trigger.Label>{t('tabs.report')}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon md="description" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </SafeAreaInsetsContext.Provider>
  );
}
