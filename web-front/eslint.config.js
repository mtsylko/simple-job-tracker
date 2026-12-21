import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import local from '../eslint-rules/one-line-comments.mjs'
import { TYPE_SCALE } from '../eslint-rules/type-scale.mjs'

const MISSING_LABELS = 'Pass `labels` from src/lib/ui-labels.ts, or this ui component shows its English copy in every language.'
const LABELLED = '/^(FileUploadField|SearchComboboxField)$/'

export default defineConfig([
  globalIgnores(['dist']),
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
    plugins: { local },
    rules: {
      'local/one-line-comments': 'error',
      'no-restricted-syntax': [
        'error',
        ...TYPE_SCALE,
        { selector: `JSXOpeningElement[name.name=${LABELLED}]:not(:has(JSXAttribute[name.name='labels']))`, message: MISSING_LABELS },
      ],
    },
  },
])
