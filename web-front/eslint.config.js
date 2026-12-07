import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import local from '../eslint-rules/one-line-comments.mjs'

const TYPE_TOKEN = 'Size text with text-2xs, text-xs or text-sm (12, 13 and 14px in index.css), not a value of its own.'
const HEADING_TYPE = 'Only headings go above 14px: a heading takes font-medium or a *Title component; other text takes text-sm or smaller.'
const NUMBER = ":matches(Literal[value=/^\\d+(\\.\\d+)?(px|rem|em)?$/], Literal[raw=/^\\d/])"
const ARBITRARY_SIZE = '/(\\btext-\\[(length:)?|\\[font-size:)(\\d*\\.?\\d+(px|rem|em)\\]|calc\\(|clamp\\()|\\btext-\\(length:/'
const LARGE_TEXT = '/^(?![\\s\\S]*\\bfont-medium\\b)[\\s\\S]*\\btext-(base|lg|xl|[2-9]xl)\\b/'
const IN_TITLE = ':not(JSXOpeningElement[name.name=/Title$/] *):not(JSXOpeningElement[name.property.name=/Title$/] *)'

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
    ignores: ['src/components/ui/**'],
    plugins: { local },
    rules: {
      'local/one-line-comments': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=${ARBITRARY_SIZE}]`, message: TYPE_TOKEN },
        { selector: `TemplateElement[value.raw=${ARBITRARY_SIZE}]`, message: TYPE_TOKEN },
        { selector: `Property[key.name='fontSize'] > ${NUMBER}`, message: TYPE_TOKEN },
        { selector: `JSXAttribute[name.name='fontSize'] ${NUMBER}`, message: TYPE_TOKEN },
        { selector: "Property[key.name='font'] > Literal[value=/\\d(px|rem|em)/]", message: TYPE_TOKEN },
        { selector: `Literal[value=${LARGE_TEXT}]${IN_TITLE}`, message: HEADING_TYPE },
        { selector: `TemplateElement[value.raw=${LARGE_TEXT}]${IN_TITLE}`, message: HEADING_TYPE },
      ],
    },
  },
])
