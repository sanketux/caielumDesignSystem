import { defineConfig } from 'vitest/config';

// The accessibility audit runs in a real browser, so it is kept out of `pnpm test`.
export default defineConfig({
  test: { environment: 'node', include: ['src/**/*.audit.ts'], testTimeout: 180_000 },
});
