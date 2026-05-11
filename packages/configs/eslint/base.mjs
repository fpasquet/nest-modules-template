// @ts-check
import eslint from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import perfectionist from 'eslint-plugin-perfectionist';
import turbo from 'eslint-plugin-turbo';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  perfectionist.configs['recommended-natural'],
  turbo.configs['flat/recommended'],
  {
    rules: {
      'perfectionist/sort-objects': 'off', // key order is often intentional
      'perfectionist/sort-classes': 'off', // member order reflects logical structure
      'perfectionist/sort-switch-case': 'off', // case order can affect fallthrough behavior
      'perfectionist/sort-modules': 'off', // declaration order can be semantically significant
    },
  },
  eslintConfigPrettier, // must be last — disables all ESLint formatting rules that Prettier handles
);
