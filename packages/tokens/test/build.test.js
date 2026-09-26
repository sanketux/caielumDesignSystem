// Checks the generated outputs. Run `pnpm build` first.
import { existsSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const dist = (file) => new URL(`../dist/${file}`, import.meta.url);

describe('build output', () => {
  let css;
  let docs;

  beforeAll(() => {
    if (!existsSync(dist('css/tokens.css'))) {
      throw new Error('dist/ is missing. Run `pnpm build` before the tests.');
    }
    css = readFileSync(dist('css/tokens.css'), 'utf8');
    docs = JSON.parse(readFileSync(dist('json/tokens.json'), 'utf8'));
  });

  it('declares a CSS variable for every non-composite token', () => {
    const missing = docs.filter((t) => t.cssVar && !css.includes(`${t.cssVar}:`));
    expect(missing.map((t) => t.name)).toEqual([]);
  });

  it('keeps the reference chain in CSS', () => {
    expect(css).toContain(
      '--cai-button-primary-bg-default: var(--cai-color-primary-primary-main);',
    );
    expect(css).toContain('--cai-color-primary-primary-main: var(--cai-color-navy-900);');
    expect(css).toContain('--cai-color-navy-900: #133d63;');
  });

  it('switches responsive spacing at the tablet and desktop breakpoints', () => {
    expect(css).toMatch(
      /@media \(min-width: 744px\) \{\s*:root \{[^}]*--cai-spacing-page-x: var\(--cai-scale-24\);/,
    );
    expect(css).toMatch(
      /@media \(min-width: 1024px\) \{\s*:root \{[^}]*--cai-spacing-page-x: var\(--cai-scale-32\);/,
    );
  });

  it('writes a class for every text style', () => {
    const typography = readFileSync(dist('css/typography.css'), 'utf8');
    const styles = docs.filter((t) => t.type === 'typography');
    expect(styles).toHaveLength(34);
    for (const style of styles) expect(typography).toContain(`.${style.className} {`);
  });
});
