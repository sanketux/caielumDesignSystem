// Accessibility audit for every Button variant, in a real browser with the shipped stylesheet.
//
// Each intent × size × content × state is rendered from the documented HTML (the same markup
// React renders; see buttonCode.test.tsx), on both page surfaces. Hover, pressed and focus are
// the browser's own :hover, :active and :focus-visible, forced through the DevTools protocol.
// The results are written to src/data/a11y/button.json, which the Button page shows.
//
// Run: pnpm --filter @caielum/site a11y   (set CHROMIUM_PATH to use an installed Chromium)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { INTENTS, SIZES, STATES, toHtml, type ButtonConfig, type State } from './buttonCode';

const require = createRequire(import.meta.url);
const css = readFileSync(require.resolve('@caielum/web/caielum.css'), 'utf8');
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const axeVersion = (require('axe-core/package.json') as { version: string }).version;

const SURFACES = [
  { id: 'page', label: 'Page (white)', token: '--cai-surface-bg-page' },
  { id: 'canvas', label: 'Canvas (warm)', token: '--cai-surface-bg-canvas' },
] as const;
const CONTENTS = ['label', 'icon'] as const;

type Rgba = [number, number, number, number];

/**
 * Failures already reported and waiting on a design decision. They stay visible on the Button
 * page as failures, but do not fail this audit, so it keeps catching new regressions.
 */
const KNOWN_ISSUES = [
  {
    check: 'contrast',
    when: { intent: 'destructive', content: 'label', state: 'hover' },
    note: 'White on button.destructive.bg.hover (color.red.600, #ee3b30) is 3.96:1; labels need 4.5:1. Waiting on a token decision.',
  },
] as const;

interface Variant {
  id: string;
  surface: (typeof SURFACES)[number]['id'];
  intent: ButtonConfig['intent'];
  size: ButtonConfig['size'];
  content: ButtonConfig['content'];
  state: State;
}

const variants: Variant[] = SURFACES.flatMap((surface) =>
  INTENTS.flatMap((intent) =>
    SIZES.flatMap((size) =>
      CONTENTS.flatMap((content) =>
        STATES.map((state) => ({
          id: `v-${surface.id}-${intent}-${size}-${content}-${state}`,
          surface: surface.id,
          intent,
          size,
          content,
          state,
        })),
      ),
    ),
  ),
);

const markup = (v: Variant) =>
  toHtml({
    intent: v.intent,
    size: v.size,
    content: v.content,
    label: v.content === 'icon' ? 'Save to favourites' : 'Send enquiry',
    icon: 'heart',
    iconLeft: v.content === 'label' ? 'plus' : null,
    state: v.state,
  }).replace('<button', `<button id="${v.id}"`);

function page(surface: (typeof SURFACES)[number]) {
  const cells = variants
    .filter((v) => v.surface === surface.id)
    .map((v) => `<div class="cell">${markup(v)}</div>`);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Button audit</title>
<style>${css}
*,*::before,*::after{transition:none!important;animation:none!important}
body{margin:0;background:var(${surface.token})}
main{display:grid;grid-template-columns:repeat(12,max-content);gap:56px;padding:56px}
</style></head><body><main>${cells.join('')}</main></body></html>`;
}

const luminance = ([r, g, b]: Rgba) => {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const over = (top: Rgba, under: Rgba): Rgba => {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i]! * a + under[i]! * (1 - a)).concat(1) as Rgba;
};
const ratio = (a: Rgba, b: Rgba) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
};
const parse = (value: string): Rgba => {
  const n = value.match(/[\d.]+/g)!.map(Number);
  return [n[0]!, n[1]!, n[2]!, n[3] ?? 1];
};

async function forceStates(page: Page, list: Variant[]) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const forced: Partial<Record<State, string[]>> = {
    hover: ['hover'],
    pressed: ['hover', 'active'],
    focus: ['focus', 'focus-visible'],
  };
  for (const v of list) {
    const classes = forced[v.state];
    if (!classes) continue;
    const { nodeId } = await cdp.send('DOM.querySelector', {
      nodeId: root.nodeId,
      selector: `#${v.id}`,
    });
    await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: classes });
  }
}

export interface VariantResult {
  surface: string;
  intent: string;
  size: string;
  content: string;
  state: State;
  contrast: number;
  contrastRequired: number | null;
  focusContrast: number | null;
  height: number;
  touchTarget: number;
  axe: string[];
  failures: string[];
  known?: string;
}

let browser: Browser;
const results: VariantResult[] = [];

beforeAll(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
afterAll(async () => {
  await browser?.close();
});

it('audits every Button variant', async () => {
  for (const surface of SURFACES) {
    const list = variants.filter((v) => v.surface === surface.id);

    // Desktop: axe, contrast, focus ring, size and semantics.
    const desk = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    await desk.setContent(page(surface));
    await forceStates(desk, list);
    await desk.addScriptTag({ content: axeSource });
    const axe = (await desk.evaluate(async () => {
      // @ts-expect-error axe is injected above
      const r = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        resultTypes: ['violations'],
      });
      return r.violations.flatMap((v: { id: string; nodes: { target: string[] }[] }) =>
        v.nodes.map((n) => ({ rule: v.id, target: String(n.target[0]) })),
      );
    })) as Array<{ rule: string; target: string }>;
    const measured = await desk.evaluate(
      ({ ids, token }) => {
        const surfaceColour = getComputedStyle(document.body).getPropertyValue('background-color');
        return Object.fromEntries(
          ids.map((id) => {
            const el = document.getElementById(id) as HTMLButtonElement;
            const cs = getComputedStyle(el);
            const box = el.getBoundingClientRect();
            return [
              id,
              {
                fg: cs.color,
                bg: cs.backgroundColor,
                surface: surfaceColour,
                outline: cs.outlineStyle === 'none' ? null : cs.outlineColor,
                outlineWidth: parseFloat(cs.outlineWidth),
                height: box.height,
                width: box.width,
                focusable: el.tabIndex >= 0 && !el.disabled,
                disabled: el.disabled,
                busy: el.getAttribute('aria-busy'),
                ariaDisabled: el.getAttribute('aria-disabled'),
                token,
              },
            ];
          }),
        );
      },
      { ids: list.map((v) => v.id), token: surface.token },
    );
    await desk.close();

    // Touch: the tap area around each button, with a coarse pointer.
    const touch = await browser.newPage({
      viewport: { width: 1600, height: 900 },
      hasTouch: true,
      isMobile: true,
    });
    await touch.setContent(page(surface));
    const tapArea = await touch.evaluate(
      (ids) => {
        const hits = (el: Element, x: number, y: number) => {
          const at = document.elementFromPoint(x, y);
          return at === el || el.contains(at);
        };
        return Object.fromEntries(
          ids.map((id) => {
            const el = document.getElementById(id)!;
            el.scrollIntoView({ block: 'center', inline: 'center' });
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            // How far a tap still lands on the button, across and down through its centre.
            // (Rounded corners are ignored, as WCAG measures the target's box.)
            const reach = (dx: number, dy: number) => {
              let d = 0;
              while (d < 60 && hits(el, cx + dx * (d + 1), cy + dy * (d + 1))) d += 1;
              return d;
            };
            const side = Math.min(reach(-1, 0) + reach(1, 0), reach(0, -1) + reach(0, 1)) + 1;
            return [id, side];
          }),
        );
      },
      list.map((v) => v.id),
    );
    await touch.close();

    for (const v of list) {
      const m = measured[v.id]!;
      const surfaceRgba = parse(m.surface);
      const bg = over(parse(m.bg), surfaceRgba);
      const contrast = ratio(parse(m.fg), bg);
      // WCAG exempts inactive controls; labels need 4.5:1, a lone icon 3:1.
      const contrastRequired = v.state === 'disabled' ? null : v.content === 'label' ? 4.5 : 3;
      const focusContrast =
        v.state === 'focus' && m.outline ? ratio(parse(m.outline), surfaceRgba) : null;
      const failures: string[] = [];
      const axeHits = axe.filter((a) => a.target === `#${v.id}`).map((a) => a.rule);
      if (axeHits.length) failures.push('axe');
      if (contrastRequired && contrast < contrastRequired) failures.push('contrast');
      if (v.state === 'focus' && (!focusContrast || focusContrast < 3 || m.outlineWidth < 2))
        failures.push('focus');
      if (m.height < 24 || m.width < 24 || tapArea[v.id]! < 44) failures.push('target');
      const semanticsOk =
        v.state === 'disabled'
          ? m.disabled && !m.focusable
          : m.focusable &&
            (v.state !== 'loading' || (m.busy === 'true' && m.ariaDisabled === 'true'));
      if (!semanticsOk) failures.push('semantics');
      const known = KNOWN_ISSUES.find(
        (k) =>
          failures.includes(k.check) &&
          Object.entries(k.when).every(([key, value]) => v[key as keyof Variant] === value),
      );
      results.push({
        ...(known && failures.every((f) => f === known.check) ? { known: known.note } : {}),
        surface: v.surface,
        intent: v.intent,
        size: v.size,
        content: v.content,
        state: v.state,
        contrast,
        contrastRequired,
        focusContrast,
        height: m.height,
        touchTarget: tapArea[v.id]!,
        axe: axeHits,
        failures,
      });
    }
  }

  const failed = results.filter((r) => r.failures.length);
  const unexpected = failed.filter((r) => !r.known);
  const report = {
    component: 'Button',
    standard: 'WCAG 2.2 AA',
    axe: axeVersion,
    surfaces: SURFACES.map(({ id, label }) => ({ id, label })),
    summary: {
      variants: results.length,
      passed: results.length - failed.length,
      failed: failed.length,
      known: failed.length - unexpected.length,
    },
    results,
  };
  const out = new URL('../../data/a11y/', import.meta.url);
  mkdirSync(out, { recursive: true });
  writeFileSync(new URL('button.json', out), `${JSON.stringify(report, null, 1)}\n`);

  expect(results).toHaveLength(SURFACES.length * INTENTS.length * SIZES.length * 2 * STATES.length);
  expect(
    unexpected.map(
      (r) => `${r.surface} ${r.intent} ${r.size} ${r.content} ${r.state}: ${r.failures.join(', ')}`,
    ),
  ).toEqual([]);
}, 180_000);
