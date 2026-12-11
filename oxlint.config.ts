import { defineConfig } from 'oxlint';

export default defineConfig({
  plugins: ['typescript', 'react', 'import', 'vitest'],
  jsPlugins: ['./tooling/oxlint/kiui-plugin.ts'],
  options: { typeAware: true },
  ignorePatterns: ['dist/**', 'storybook-static/**', '.tmp/**', 'examples/**', 'node_modules/**'],
  categories: { correctness: 'error' },
  rules: {
    'react/rules-of-hooks': 'error',
    'react/exhaustive-deps': 'error',
    'typescript/no-floating-promises': 'error',
    'import/no-cycle': 'error',
  },
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // Library code imports itself relatively; the @kiui/* prefix is for apps only
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['kiui', 'kiui/*', '@kiui/*'],
                message: 'Inside src/, import relatively (e.g. ../../base/input), never kiui or @kiui/*.',
              },
            ],
          },
        ],
        'kiui/layer-boundaries': 'error',
        'kiui/barrel-reexport-only': 'error',
        'kiui/no-raw-tailwind-in-cva': 'error',
      },
    },
  ],
});
