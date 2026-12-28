import { BUILT_IN_SYMPTOMS } from '@/db/built-in-symptoms';

import i18n from '..';

it('is ready at once, and fills in values without escaping them', () => {
  expect(i18n.t('rating.option', { symptom: 'Pain & more', value: 3 })).toBe(
    'Pain & more, 3 of 10',
  );
});

it.each(BUILT_IN_SYMPTOMS)('has a name and says which end is best for $key', (symptom) => {
  expect(i18n.exists(`symptoms.${symptom.key}.name`)).toBe(true);
  expect(i18n.t(`symptoms.${symptom.key}.scale`)).toContain(
    symptom.higherIsBetter ? '10 = best' : '10 = worst',
  );
});

it('falls back to English for a language it does not have', () => {
  expect(i18n.getFixedT('pt-BR')('tabs.today')).toBe('Today');
});
