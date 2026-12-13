import stylistic from '@stylistic/eslint-plugin';
import pluginQuery from '@tanstack/eslint-plugin-query';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import jsxA11y from 'eslint-plugin-jsx-a11y';

const eslintConfig = [
  {
    ignores: [
      `.next/**`,
      `node_modules/**`,
      `public/**`,
      `next-env.d.ts`,
      `playwright-report/**`,
      `test-results/**`,
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  ...pluginQuery.configs[`flat/recommended`],
  {
    // eslint-config-next already registers the jsx-a11y plugin: only add the strict rules
    rules: jsxA11y.flatConfigs.strict.rules,
  },
  prettierRecommended,
  {
    rules: {
      camelcase: `off`,
      'no-unused-vars': `off`,
      'react/no-unescaped-entities': `off`,
      '@tanstack/query/exhaustive-deps': `off`,
      'jsx-a11y/media-has-caption': `off`,
      // React Compiler rules added by eslint-plugin-react-hooks v7: existing
      // code breaks them in several places, keep them visible as warnings
      'react-hooks/set-state-in-effect': `warn`,
      'jsx-a11y/anchor-is-valid': [
        `error`,
        {
          components: [`Link`],
          specialLink: [`hrefLeft`, `hrefRight`],
          aspects: [`invalidHref`, `preferButton`],
        },
      ],
      'import/extensions': [
        `error`,
        `ignorePackages`,
        { ts: `never`, tsx: `never`, js: `never`, jsx: `never` },
      ],
      'import/order': [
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
];

export default eslintConfig;
