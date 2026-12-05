const js = require('@eslint/js');
const tseslint = require('typescript-eslint');
const reactHooks = require('eslint-plugin-react-hooks');

function domainBoundary(otherDomain) {
  return ['error', {
    patterns: [
      { regex: `^@dupla4/${otherDomain}(?:/|$)` },
      { regex: `^(?:\\./)?(?:[^/]+/)*\\.\\./(?:[^/]+/)*${otherDomain}(?:/|$)` },
      { group: ['apps/*', 'apps/**'] },
    ],
  }];
}

module.exports = tseslint.config(
  { ignores: ['node_modules/**', '**/node_modules/**', 'apps/mobile/.expo/**', 'apps/mobile/metro.config.js'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    files: ['packages/account/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': domainBoundary('cards'),
    },
  },
  {
    files: ['packages/cards/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': domainBoundary('account'),
    },
  },
  {
    files: ['apps/web/src/modules/account/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': domainBoundary('card'),
    },
  },
  {
    files: ['apps/web/src/modules/card/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': domainBoundary('account'),
    },
  },
);
