import reactPlugin from '@eslint-react/eslint-plugin';
import nextPlugin from '@next/eslint-plugin-next';
import stylistic from '@stylistic/eslint-plugin';
import pluginQuery from '@tanstack/eslint-plugin-query';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint, { configs as tsConfigs } from 'typescript-eslint';

// ESLint 10 flat config. eslint-config-next, eslint-plugin-import,
// eslint-plugin-react and eslint-plugin-jsx-a11y do not support ESLint 10
// yet: they are replaced by the Next.js plugin itself, eslint-plugin-import-x,
// @eslint-react/eslint-plugin and eslint-plugin-jsx-a11y-x.
export default tseslint.config(
  {
    ignores: [
      `.next/**`,
      `.open-next/**`,
      `.wrangler/**`,
      `node_modules/**`,
      `public/**`,
      `next-env.d.ts`,
      `playwright-report/**`,
      `test-results/**`,
    ],
  },
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  ...tsConfigs.recommended,
  // eslint-disable-next-line import-x/no-named-as-default-member -- CommonJS module without named exports
  nextPlugin.configs[`core-web-vitals`],
  reactHooks.configs.flat[`recommended-latest`],
  {
    files: [`**/*.{ts,tsx}`],
    ...reactPlugin.configs[`recommended-typescript`],
  },
  {
    // Keep the official eslint-plugin-react-hooks rules: turn off the
    // @eslint-react copies of the same rules
    files: [`**/*.{ts,tsx}`],
    rules: Object.fromEntries(
      Object.keys(
        reactPlugin.configs[`disable-conflict-eslint-plugin-react-hooks`].rules,
      ).map((rule) => [rule.replace(`react-hooks/`, `@eslint-react/`), `off`]),
    ),
  },
  jsxA11y.configs.strict,
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  ...pluginQuery.configs[`flat/recommended`],
  prettierRecommended,
  {
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver()],
    },
    rules: {
      camelcase: `off`,
      'no-unused-vars': `off`,
      '@tanstack/query/exhaustive-deps': `off`,
      'jsx-a11y-x/media-has-caption': `off`,
      // Scrollable tables are focusable regions, so keyboard users can
      // scroll them (WCAG 2.1.1)
      'jsx-a11y-x/no-noninteractive-tabindex': [
        `error`,
        { tags: [], roles: [`tabpanel`, `region`] },
      ],
      // React Compiler rules of eslint-plugin-react-hooks v7: existing code
      // breaks them in several places, keep them visible as warnings
      'react-hooks/set-state-in-effect': `warn`,
      'jsx-a11y-x/anchor-is-valid': [
        `error`,
        {
          components: [`Link`],
          specialLink: [`hrefLeft`, `hrefRight`],
          aspects: [`invalidHref`, `preferButton`],
        },
      ],
      'import-x/extensions': [
        `error`,
        `ignorePackages`,
        { ts: `never`, tsx: `never`, js: `never`, jsx: `never` },
      ],
      'import-x/order': [
        `error`,
        {
          groups: [
            `builtin`,
            `external`,
            `internal`,
            [`parent`, `sibling`],
            `object`,
            `type`,
            `index`,
          ],
          pathGroups: [
            {
              pattern: `{react,react-dom/**}`,
              group: `external`,
              position: `before`,
            },
          ],
          pathGroupsExcludedImportTypes: [`react`],
          'newlines-between': `always`,
          alphabetize: { order: `asc`, caseInsensitive: true },
        },
      ],
    },
  },
  {
    files: [`**/*.ts`, `**/*.tsx`],
    plugins: { '@stylistic': stylistic },
    rules: {
      '@typescript-eslint/ban-ts-comment': `off`,
      '@typescript-eslint/no-explicit-any': `off`,
      '@typescript-eslint/no-namespace': `off`,
      '@typescript-eslint/no-unused-vars': [
        `warn`,
        { varsIgnorePattern: `^_` },
      ],
      '@stylistic/quotes': [`error`, `backtick`, { avoidEscape: true }],
    },
  },
);
