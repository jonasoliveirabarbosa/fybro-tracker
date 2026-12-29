import { useTranslation } from 'react-i18next';

import { Screen, Text } from '@/components/ui';

export default function TodayScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <Text>{t('today.placeholder')}</Text>
    </Screen>
  );
}
