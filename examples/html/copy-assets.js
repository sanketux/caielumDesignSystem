// Copies the stylesheet into ./assets, as a PHP or static site would.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
mkdirSync('assets', { recursive: true });
copyFileSync(require.resolve('@sanketux/web/caielum.min.css'), 'assets/caielum.min.css');
copyFileSync(require.resolve('@sanketux/web/base.css'), 'assets/base.css');
console.log('Copied caielum.min.css and base.css to assets/');
