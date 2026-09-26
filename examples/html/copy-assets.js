// Copies the stylesheet into ./assets, as a PHP or static site would.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
mkdirSync('assets', { recursive: true });
copyFileSync(require.resolve('@caielum/web/caielum.min.css'), 'assets/caielum.min.css');
copyFileSync(require.resolve('@caielum/web/base.css'), 'assets/base.css');
console.log('Copied caielum.min.css and base.css to assets/');
