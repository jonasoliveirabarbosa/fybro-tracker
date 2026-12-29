import { useTranslation } from 'react-i18next';

import { Screen, Text } from '@/components/ui';

export default function ReportScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <Text>{t('report.placeholder')}</Text>
    </Screen>
  );
}
