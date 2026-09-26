// Checks the bundled stylesheet. Run `pnpm build` first.
import { existsSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

// Splits a selector list on its top-level commas, leaving :not(a, b) intact.
function splitSelectors(list) {
  const out = [];
  let depth = 0;
  let current = '';
  for (const ch of list) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  return [...out, current];
}

const dist = new URL('../dist/caielum.css', import.meta.url);

describe('caielum.css', () => {
  let css;

  beforeAll(() => {
    if (!existsSync(dist)) throw new Error('dist/ is missing. Run `pnpm build` before the tests.');
    css = readFileSync(dist, 'utf8');
  });

  it('defines every token variable that a component uses', () => {
    const defined = new Set([...css.matchAll(/(--cai-[a-z0-9-]+):/g)].map((m) => m[1]));
    const used = new Set([...css.matchAll(/var\((--cai-[a-z0-9-]+)/g)].map((m) => m[1]));
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
  });

  it('does not style bare elements', () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/(^|})\s*([^{}@]+)\{/g) ?? [];
    const selectors = rules
      .map((r) =>
        r
          .replace(/^}?\s*/, '')
          .replace(/\{$/, '')
          .trim(),
      )
      .flatMap(splitSelectors)
      .map((s) => s.trim())
      .filter((s) => s && !/^(from|to|\d+%)$/.test(s));
    const unscoped = selectors.filter((s) => !s.startsWith(':root') && !s.startsWith('.cai-'));
    expect(unscoped).toEqual([]);
  });
});
