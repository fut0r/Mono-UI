import js from '@eslint/js'
import globals from 'globals'
import prettier from 'eslint-config-prettier'

export default [
  {
    ignores: [
      'site/**',
      'release/**',
      'artifacts/**',
      'dist/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'product-results/**',
      '**/*.min.js',
      'packages/fonts/**',
      'packages/icons/**',
      '.netlify/**',
    ],
  },
  js.configs.recommended,
  {
    languageOptions: { globals: { ...globals.nodeBuiltin, ...globals.browser, MonoUI: 'readonly' } },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-throw-literal': 'error',
      eqeqeq: ['error', 'smart'],
    },
  },
  prettier,
]
