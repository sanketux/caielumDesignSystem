import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [mdx(), react()],
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Pages that moved from Components to Patterns keep their old addresses working.
  redirects: {
    '/components/otp-input': '/patterns/otp-input/',
    '/components/empty-state': '/patterns/empty-state/',
    '/components/app-header': '/patterns/app-header/',
    '/components/combobox': '/patterns/combobox/',
  },
  markdown: {
    shikiConfig: { theme: 'github-light', wrap: false },
  },
});
