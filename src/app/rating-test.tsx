import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { RatingRow, Screen, Text } from '@/components/ui';
import type { BuiltInSymptomKey } from '@/db/built-in-symptoms';
import { listSymptoms } from '@/db/database';

// For trying the Rating buttons on a phone with TalkBack and the largest font. Step 2 replaces it.
export default function RatingTest() {
  const { t } = useTranslation();
  const [symptoms] = useState(listSymptoms);
  const [values, setValues] = useState<Record<string, number | null>>({});
  return (
    <Screen>
      <Text variant="hint">Nothing here is saved.</Text>
      {symptoms.map(({ id, key }) => {
        const symptom = t(`symptoms.${key as BuiltInSymptomKey}.name`);
        return (
          <RatingRow
            key={id}
            label={symptom}
            scale={t(`symptoms.${key as BuiltInSymptomKey}.scale`)}
            value={values[id] ?? null}
            onChange={(value) => setValues((all) => ({ ...all, [id]: value }))}
            describe={(value) => t('rating.option', { symptom, value })}
          />
        );
      })}
    </Screen>
  );
}
