// Enforces the token architecture described in the design file's Read me:
// Brand holds raw values, Alias names them, Mapped holds component tokens,
// and references flow one way, Brand <- Alias <- Mapped.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const SRC = new URL('../src/', import.meta.url);
const REF = /\{([^}]+)\}/g;

function flatten(node, path = [], out = []) {
  if (node && typeof node === 'object' && '$value' in node) {
    out.push({ path: path.join('.'), value: node.$value, extensions: node.$extensions });
    return out;
  }
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith('$')) flatten(child, [...path, key], out);
  }
  return out;
}

const layers = Object.fromEntries(
  readdirSync(SRC)
    .filter((f) => f.endsWith('.tokens.json'))
    .map((f) => [
      f.replace('.tokens.json', ''),
      flatten(JSON.parse(readFileSync(new URL(f, SRC), 'utf8'))),
    ]),
);

const layerOf = new Map(
  Object.entries(layers).flatMap(([layer, tokens]) => tokens.map((t) => [t.path, layer])),
);

const strings = (value) =>
  typeof value === 'string'
    ? [value]
    : value && typeof value === 'object'
      ? Object.values(value).flatMap(strings)
      : [];

const refsIn = (token) =>
  strings([token.value, token.extensions]).flatMap((s) => [...s.matchAll(REF)].map((m) => m[1]));

const edges = (layer) =>
  layers[layer].flatMap((token) =>
    refsIn(token).map((ref) => ({ from: token.path, to: ref, toLayer: layerOf.get(ref) })),
  );

// Mapped tokens that reach Brand directly although they are not type metrics.
// Each one is an open audit finding; fix it in Figma and here, then remove it.
const KNOWN_MAPPED_TO_BRAND = ['surface.text.positive', 'surface.text.notice'];

describe('token architecture', () => {
  it('has no duplicate token paths across files', () => {
    const all = Object.values(layers).flat();
    expect(new Set(all.map((t) => t.path)).size).toBe(all.length);
  });

  it('resolves every reference', () => {
    const broken = Object.keys(layers)
      .flatMap(edges)
      .filter((e) => !e.toLayer);
    expect(broken).toEqual([]);
  });

  it('keeps Brand free of references', () => {
    expect(edges('brand')).toEqual([]);
  });

  it('points Alias at Brand, or at Alias only from the border-color family', () => {
    const bad = edges('alias').filter(
      (e) =>
        !(e.toLayer === 'brand' || (e.toLayer === 'alias' && e.from.startsWith('border-color.'))),
    );
    expect(bad).toEqual([]);
  });

  it('points Mapped at Alias, or at Brand only for type metrics', () => {
    const bad = edges('mapped').filter((e) => {
      if (e.toLayer === 'alias') return false;
      if (e.toLayer === 'brand' && e.from.startsWith('typography.')) return false;
      return !KNOWN_MAPPED_TO_BRAND.includes(e.from);
    });
    expect(bad).toEqual([]);
  });

  it('points Responsive at the Brand scale', () => {
    const bad = edges('responsive').filter((e) => !e.to.startsWith('scale.'));
    expect(bad).toEqual([]);
  });

  it('uses lowercase, kebab-case path segments', () => {
    const bad = Object.values(layers)
      .flat()
      .filter((t) => !t.path.split('.').every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)));
    expect(bad.map((t) => t.path)).toEqual([]);
  });

  it('never encodes two axes in one segment of a component token', () => {
    // "bg/selected-disabled" is wrong; "selected/bg/disabled" is right.
    const states = ['default', 'hover', 'pressed', 'disabled', 'focus', 'selected'];
    const bad = layers.mapped.filter((t) =>
      t.path
        .split('.')
        .some((s) => states.some((a) => states.some((b) => a !== b && s === `${a}-${b}`))),
    );
    expect(bad.map((t) => t.path)).toEqual([]);
  });
});
