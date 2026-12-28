const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  globalIgnores(['android/*', 'ios/*', 'dist/*', '.expo/*', 'src/db/migrations/*']),
  expoConfig,
  {
    // Screens use our own components, so theme, touch targets and TalkBack labels stay in one place.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**', 'src/theme/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@expo/ui', '@expo/ui/*'], message: 'Import from @/components/ui instead.' },
          ],
        },
      ],
    },
  },
  prettierConfig,
]);
