// The HTML the docs tell people to copy must match what the React component renders.
import { Divider } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { dividerJsx, ORIENTATIONS, toHtml, VARIANTS, type DividerConfig } from './dividerCode';

function render(cfg: DividerConfig): string {
  return renderToStaticMarkup(
    <Divider orientation={cfg.orientation} variant={cfg.variant} label={cfg.label} />,
  );
}

// A comparable description of an element: tag, attributes (classes as a set) and children.
function describeNode(node: Node): unknown {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  const el = node as Element;
  const attrs = Object.fromEntries(
    Array.from(el.attributes).map((a) => [
      a.name,
      a.name === 'class' ? a.value.split(/\s+/).filter(Boolean).sort().join(' ') : a.value,
    ]),
  );
  return {
    tag: el.tagName.toLowerCase(),
    attrs,
    children: Array.from(el.childNodes).map(describeNode),
  };
}

function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return describeNode(host.firstElementChild!);
}

const cases: DividerConfig[] = ORIENTATIONS.flatMap((orientation) =>
  VARIANTS.flatMap((variant) => [
    { orientation, variant },
    { orientation, variant, label: 'or' },
  ]),
);
cases.push({ orientation: 'horizontal', variant: 'solid', label: 'Day 2 & "3" <b>' });

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers all eight Figma variants', () => {
    expect(cases).toHaveLength(9);
  });

  it('writes React with only the props that differ from the defaults', () => {
    expect(dividerJsx({ orientation: 'horizontal', variant: 'solid' })).toBe('<Divider />');
    expect(dividerJsx({ orientation: 'vertical', variant: 'dashed', label: 'or' })).toBe(
      '<Divider orientation="vertical" variant="dashed" label="or" />',
    );
  });
});
