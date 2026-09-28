import { fileURLToPath } from 'node:url';
import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';
import { mergeConfig } from 'vite';

export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.mdx', '../src/**/*.stories.tsx'],
  addons: [
    {
      name: '@storybook/addon-docs',
      // Tables in the documentation pages are GitHub-flavoured Markdown.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-a11y',
  ],
  core: { disableTelemetry: true },
  // The brand mark lives with the docs site; the workshop serves the same files.
  staticDirs: [{ from: '../../site/public/brand', to: '/brand' }],
  managerHead: (head) =>
    `${head}<link rel="icon" type="image/png" sizes="32x32" href="./brand/caielum-mark-32.png" />`,
  docs: { defaultName: 'Overview' },
  // Render the React components from their source, so prop tables show their types and
  // descriptions. This is the same code the package build compiles, not a copy.
  viteFinal: (config) =>
    mergeConfig(config, {
      resolve: {
        alias: [
          {
            find: /^@sanketux\/react$/,
            replacement: fileURLToPath(
              new URL('../../../packages/react/src/index.ts', import.meta.url),
            ),
          },
        ],
      },
    }),
});
