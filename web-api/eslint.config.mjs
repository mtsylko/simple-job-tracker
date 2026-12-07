import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import local from '../eslint-rules/one-line-comments.mjs'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.node,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    plugins: { local },
    rules: { 'local/one-line-comments': 'error' },
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          'FunctionDeclaration',
          'VariableDeclarator > ArrowFunctionExpression',
          'MethodDefinition[accessibility="private"] > FunctionExpression',
        ].flatMap((fn) => [
          `${fn} > BlockStatement[body.length=1] > ReturnStatement > NewExpression[callee.name=/Exception$/]`,
          `${fn} > NewExpression[callee.name=/Exception$/]`,
        ]).map((selector) => ({
          selector,
          message: 'Throw the exception where it happens, not from a function that only builds it (web-api/CLAUDE.md)',
        })),
      ],
    },
  },
])
