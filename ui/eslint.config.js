import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig } from 'eslint/config'
import local from '../eslint-rules/one-line-comments.mjs'
import { TYPE_SCALE } from '../eslint-rules/type-scale.mjs'

export default defineConfig([
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/**'],
    plugins: { local },
    rules: {
      'local/one-line-comments': 'error',
      'no-restricted-syntax': [
        'error',
        ...TYPE_SCALE,
        { selector: "TSPropertySignature[key.name='labels']", message: 'Our own components read their words with useUiLabels(); add them to src/labels/labels.ts, not a labels prop.' },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: ['react-i18next', 'i18next', 'react-router', 'react-router-dom', 'nuqs', '@tanstack/react-query', '@job-tracker/shared'],
        patterns: [{ regex: '^@/', message: 'Import inside the package by its name, @job-tracker/ui/...' }],
      }],
    },
  },
  {
    files: ['src/labels/**'],
    rules: {
      'no-restricted-syntax': ['error', ...TYPE_SCALE],
    },
  },
])
