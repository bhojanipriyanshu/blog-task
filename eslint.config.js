// Flat ESLint config for ESLint v9+
// Mirrors previous .eslintrc.json and .eslintignore settings

import js from '@eslint/js';
import { FlatCompat } from '@eslint/eslintrc';
import eslintConfigPrettier from 'eslint-config-prettier';
import globals from 'globals';

const compat = new FlatCompat({ baseDirectory: process.cwd() });

export default [
  // Files/folders to ignore (migrated from .eslintignore)
  {
    ignores: ['node_modules', 'build', 'dist', 'coverage', '.husky', 'eslint.config.js']
  },

  // Base recommended rules from ESLint
  js.configs.recommended,

  // Include legacy shareable configs via FlatCompat
  ...compat.extends(
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    // Enables the new JSX transform (no need for React in scope)
    'plugin:react/jsx-runtime',
    'prettier'
  ),

  // Project-specific settings and overrides
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true }
      },
      globals: {
        ...globals.browser
      }
    },
    settings: {
      react: { version: 'detect' }
    },
    rules: {
      // Match previous custom rules
      'react/prop-types': 'off'
    }
  },

  // Disable rules that would conflict with Prettier formatting
  eslintConfigPrettier
];
