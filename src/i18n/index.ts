import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';

// To add a language, add its file here.
const resources = { en: { translation: en } };

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources,
  lng: getLocales()[0]?.languageTag,
  fallbackLng: 'en',
  supportedLngs: Object.keys(resources),
  nonExplicitSupportedLngs: true,
  // The texts are bundled, so they are ready before the first screen.
  initAsync: false,
  // React Native has no HTML to escape.
  interpolation: { escapeValue: false },
});

export default i18n;
