// The built token list, for foundation pages. Pages read it, so they never drift from the tokens.
import all from '@sanketux/tokens/json';

export interface DocToken {
  name: string;
  cssVar: string | null;
  className: string | null;
  layer: string;
  type: string;
  value: unknown;
  reference: string | null;
  description: string | null;
  modes: Record<string, string> | null;
}

export const tokens = all as DocToken[];

export const byPrefix = (prefix: string | string[]) => {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  return tokens.filter((t) => prefixes.some((p) => t.name === p || t.name.startsWith(`${p}.`)));
};

export const lastSegment = (name: string) => name.split('.').pop() ?? name;

export function display(value: unknown): string {
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .map(([k, v]) => `${k}: ${String(v)}`)
      .join(', ');
  }
  return String(value);
}

/** One token by name. Throws when it does not exist, so a renamed token fails the build. */
export function token(name: string): DocToken {
  const found = tokens.find((t) => t.name === name);
  if (!found) throw new Error(`Unknown token: ${name}`);
  return found;
}
