// Bundles src/ into dist/: caielum.css (readable), caielum.min.css and base.css.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import browserslist from 'browserslist';
import { browserslistToTargets, bundleAsync } from 'lightningcss';

const require = createRequire(import.meta.url);
const targets = browserslistToTargets(browserslist());

const resolver = {
  resolve(specifier, from) {
    return specifier.startsWith('.')
      ? resolve(dirname(from), specifier)
      : require.resolve(specifier);
  },
};

async function bundle(entry, minify) {
  const { code, warnings } = await bundleAsync({ filename: entry, resolver, targets, minify });
  if (warnings.length) throw new Error(warnings.map((w) => w.message).join('\n'));
  return code;
}

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
writeFileSync('dist/caielum.css', await bundle('src/caielum.css', false));
writeFileSync('dist/caielum.min.css', await bundle('src/caielum.css', true));
writeFileSync('dist/base.css', await bundle('src/base.css', false));
console.log('Built dist/caielum.css, dist/caielum.min.css and dist/base.css');
