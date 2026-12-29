import type en from './en.json';

// Makes a misspelled or missing text a type error.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}
