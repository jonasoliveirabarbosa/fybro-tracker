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
  {
    // Everything else reads and writes data through functions in src/db.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/db/**'],
    rules: {
      // The TypeScript version of the rule, so it adds to the one above instead of replacing it.
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['drizzle-orm', 'drizzle-orm/*', 'expo-sqlite', '@/db/schema'],
              message: 'Add a function to src/db instead.',
            },
          ],
        },
      ],
    },
  },
  prettierConfig,
]);
