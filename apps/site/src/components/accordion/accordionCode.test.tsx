// The HTML the docs tell people to copy must match what the React component renders.
import { Accordion } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FAQ, itemHtml, toReact, toScript, type AccordionItem } from './accordionCode';

function render(item: AccordionItem, level: 2 | 3 | 4 | 5 | 6 = 3): string {
  return renderToStaticMarkup(
    <Accordion id={item.id} title={item.title} defaultOpen={item.open} headingLevel={level}>
      {item.body.split(/\n\s*\n/).map((p, i) => (
        <p key={i}>{p.trim()}</p>
      ))}
    </Accordion>,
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
  return describeNode(host.firstElementChild!);
}

const items: AccordionItem[] = [
  ...FAQ,
  { id: 'odd', title: 'Kids <paradise> & "more"?', body: 'One & <two>.\n\nA second "paragraph".' },
];
const cases = items.flatMap((item) =>
  [false, true].flatMap((open) =>
    ([2, 3, 4] as const).map((level) => ({ item: { ...item, open }, level })),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c).slice(0, 160), c] as const))(
    '%s',
    (_, { item, level }) => {
      expect(parse(itemHtml(item, level))).toEqual(parse(render(item, level)));
    },
  );

  it('covers closed and open, three heading levels, and escaping', () => {
    expect(cases).toHaveLength(items.length * 2 * 3);
  });

  it('writes the script, closing the others only for one at a time', () => {
    expect(toScript({ items: FAQ })).not.toContain('One at a time');
    expect(toScript({ items: FAQ, single: true })).toContain('One at a time');
  });

  it('writes React with state only for one at a time', () => {
    expect(toReact({ items: FAQ })).not.toContain('useState');
    const single = toReact({ items: FAQ, single: true });
    expect(single).toContain("open={open === 'included'}");
    expect(single).toContain("import { useState } from 'react';");
  });
});
