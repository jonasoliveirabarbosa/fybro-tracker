import i18n from '..';

it('is ready at once, and fills in values without escaping them', () => {
  expect(i18n.t('rating.option', { symptom: 'Pain & more', value: 3 })).toBe(
    'Pain & more, 3 of 10',
  );
});

it('falls back to English for a language it does not have', () => {
  expect(i18n.getFixedT('pt-BR')('tabs.today')).toBe('Today');
});
