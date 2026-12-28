import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { RatingRow, Screen, Text } from '@/components/ui';

const SYMPTOMS = ['pain', 'fatigue', 'sleep_quality', 'fibro_fog', 'stiffness', 'mood'] as const;

// For trying the Rating buttons on a phone with TalkBack and the largest font. Step 2 replaces it.
export default function RatingTest() {
  const { t } = useTranslation();
  const [values, setValues] = useState<Record<string, number | null>>({});
  return (
    <Screen>
      <Text variant="hint">Nothing here is saved.</Text>
      {SYMPTOMS.map((key) => {
        const symptom = t(`symptoms.${key}.name`);
        return (
          <RatingRow
            key={key}
            label={symptom}
            scale={t(`symptoms.${key}.scale`)}
            value={values[key] ?? null}
            onChange={(value) => setValues((all) => ({ ...all, [key]: value }))}
            describe={(value) => t('rating.option', { symptom, value })}
          />
        );
      })}
    </Screen>
  );
}
