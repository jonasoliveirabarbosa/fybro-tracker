import { useTranslation } from 'react-i18next';

import { Screen, Text } from '@/components/ui';

export default function HistoryScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <Text>{t('history.placeholder')}</Text>
    </Screen>
  );
}
