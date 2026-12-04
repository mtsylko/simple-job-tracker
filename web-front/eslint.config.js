import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const PX_TYPE = 'Size type in rem: the root size in index.css scales the whole app, a px size stays put.'
const PX_NUMBER = ":matches(Literal[value=/^\\d+(\\.\\d+)?(px)?$/], Literal[raw=/^\\d/])"
const PX_CLASS = '/(\\btext-\\[(length:)?|\\[font-size:)\\d+(\\.\\d+)?px\\]/'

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
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=${PX_CLASS}]`, message: PX_TYPE },
        { selector: `TemplateElement[value.raw=${PX_CLASS}]`, message: PX_TYPE },
        { selector: `Property[key.name='fontSize'] > ${PX_NUMBER}`, message: PX_TYPE },
        { selector: `JSXAttribute[name.name='fontSize'] ${PX_NUMBER}`, message: PX_TYPE },
        { selector: "Property[key.name='font'] > Literal[value=/\\dpx/]", message: PX_TYPE },
      ],
    },
  },
])
