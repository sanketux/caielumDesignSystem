import { copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { defineConfig } from 'tsup';

const require = createRequire(import.meta.url);

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  // tsup's declaration bundler sets baseUrl, which TypeScript 6 deprecates.
  dts: { compilerOptions: { ignoreDeprecations: '6.0' } },
  clean: true,
  sourcemap: true,
  target: 'es2022',
  external: ['react', 'react-dom'],
  // Components attach event handlers, so frameworks with server components need this marker.
  banner: { js: "'use client';" },
  async onSuccess() {
    // Ship the shared stylesheet so React apps can import it from this package.
    copyFileSync(require.resolve('@sanketux/web/caielum.css'), 'dist/styles.css');
  },
});
