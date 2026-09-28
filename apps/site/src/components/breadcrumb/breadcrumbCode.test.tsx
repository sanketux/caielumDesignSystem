// The HTML the docs tell people to copy must match what the React component renders.
import { Breadcrumb } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { toHtml, toReact, TRAIL, type BreadcrumbConfig } from './breadcrumbCode';

function render(cfg: BreadcrumbConfig): string {
  return renderToStaticMarkup(
    <Breadcrumb
      items={cfg.items}
      label={cfg.label}
      maxItems={cfg.maxItems}
      variant={cfg.variant}
    />,
  );
}

// A comparable description of an element: tag, attributes (classes as a set) and children.
function describeNode(node: Node): unknown {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    return text ? text : null;
  }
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
    children: Array.from(el.childNodes)
      .map(describeNode)
      .filter((c) => c !== null),
  };
}

function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return host.firstElementChild ? describeNode(host.firstElementChild) : null;
}

const awkward = [{ label: 'Say "hi" <b>', href: '/a?b=1&c="2"' }, { label: 'Tom & Jerry’s' }];
const cases: BreadcrumbConfig[] = [
  ...[2, 3, 4, 5].map((n) => ({ items: [TRAIL[0]!, ...TRAIL.slice(5 - n + 1)] })),
  ...[2, 3, 4, 5].map((maxItems) => ({ items: TRAIL, maxItems })),
  { items: TRAIL.slice(2), maxItems: 2 },
  { items: TRAIL, variant: 'back' },
  { items: [TRAIL[0]!], variant: 'back' },
  { items: awkward, label: 'Trail "here"' },
  { items: [...awkward].reverse(), variant: 'back' },
];

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('writes React with the trail and only the props that differ from the defaults', () => {
    expect(toReact({ items: TRAIL.slice(3), maxItems: 3, variant: 'back' })).toBe(
      "import { Breadcrumb } from '@sanketux/react';\n\n" +
        'const trail = [\n' +
        "  { label: 'Munnar', href: '/packages/kerala/munnar' },\n" +
        "  { label: 'Kerala Backwaters & Hills Escape' },\n" +
        '];\n\n' +
        '<Breadcrumb items={trail} maxItems={3} variant="back" />',
    );
    expect(toReact({ items: [{ label: "Asha's" }], label: 'Trail' })).toContain(
      "{ label: 'Asha\\'s' }",
    );
    expect(toReact({ items: [], label: 'Breadcrumb' })).toContain('<Breadcrumb items={trail} />');
  });
});
