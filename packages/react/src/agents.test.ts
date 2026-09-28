// AGENTS.md tells AI agents what exists, and that nothing else does. These checks keep it true:
// every export is listed, and every token and class it names is one the packages ship.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as api from './index';

const root = resolve(__dirname, '../../..');
const agents = readFileSync(resolve(__dirname, '../AGENTS.md'), 'utf8');

function built(path: string) {
  const file = resolve(root, path);
  if (!existsSync(file)) throw new Error(`${path} is missing: run pnpm build first.`);
  return readFileSync(file, 'utf8');
}

/** Expands `a-{b,c}-d` into `a-b-d` and `a-c-d`, for every brace group. */
function expand(name: string): string[] {
  const match = /\{([^}]*)\}/.exec(name);
  if (!match) return [name];
  return match[1]!
    .split(',')
    .flatMap((part) =>
      expand(name.slice(0, match.index) + part.trim() + name.slice(match.index + match[0].length)),
    );
}

describe('AGENTS.md', () => {
  it('lists every export of @sanketux/react', () => {
    const missing = Object.keys(api).filter((name) => !new RegExp(`\\b${name}\\b`).test(agents));
    expect(missing).toEqual([]);
  });

  it('names only CSS variables the tokens define', () => {
    const css = built('packages/tokens/dist/css/tokens.css');
    const defined = new Set(css.match(/--cai-[a-z0-9-]+(?=:)/g));
    const named = (agents.match(/--cai-[a-z0-9-]*(?:\{[^}]*\}[a-z0-9-]*)*/g) ?? [])
      // `--cai-color-*` and `--cai-border-color-<name>` are patterns, not names.
      .filter((n) => !n.endsWith('-'))
      .flatMap(expand);
    const unknown = [...new Set(named)].filter((n) => !defined.has(n));
    expect(unknown).toEqual([]);
  });

  it('names only classes the stylesheets define', () => {
    const css =
      built('packages/web/dist/caielum.css') + built('packages/tokens/dist/css/typography.css');
    const named = (agents.match(/(?<![-\w])(?:\.)?cai-[a-z0-9_-]*(?:\{[^}]*\}[a-z0-9_-]*)*/g) ?? [])
      .map((n) => n.replace(/^\./, ''))
      .filter((n) => !n.endsWith('-') && !n.endsWith('_'))
      .flatMap(expand);
    const unknown = [...new Set(named)].filter(
      (n) => !new RegExp(`\\.${n.replace(/[-_]/g, '\\$&')}(?![a-z0-9_-])`).test(css),
    );
    expect(unknown).toEqual([]);
  });
});
