// The HTML the docs tell people to copy must match what the React component renders.
import { Button, EmptyState } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ILLUSTRATIONS, SAMPLE, toHtml, toReact, type EmptyStateConfig } from './emptyStateCode';

function render(cfg: EmptyStateConfig): string {
  return renderToStaticMarkup(
    <EmptyState
      title={cfg.title}
      message={cfg.message}
      illustration={cfg.illustration ? ILLUSTRATIONS[cfg.illustration].src : undefined}
      action={cfg.action ? <Button>{cfg.action}</Button> : undefined}
    />,
  );
}

// A comparable description of an element: tag, attributes (classes as a set) and children.
// Ids React makes are compared by where they are used.
function describeNode(node: Node, ids: Map<string, string>): unknown {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    return text ? text : null;
  }
  const el = node as Element;
  const attrs = Object.fromEntries(
    Array.from(el.attributes).map((a) => [
      a.name,
      a.name === 'class'
        ? a.value.split(/\s+/).filter(Boolean).sort().join(' ')
        : (ids.get(a.value) ?? a.value),
    ]),
  );
  return {
    tag: el.tagName.toLowerCase(),
    attrs,
    children: Array.from(el.childNodes)
      .map((c) => describeNode(c, ids))
      .filter((c) => c !== null),
  };
}

// React 19 may put a <link rel="preload"> for the illustration first, so find the empty state.
function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  const ids = new Map(
    Array.from(host.querySelectorAll('[id]'), (el, i) => [el.id, `ID${i}`] as const),
  );
  return describeNode(host.querySelector('.cai-empty-state')!, ids);
}

const cases: EmptyStateConfig[] = [
  SAMPLE,
  { ...SAMPLE, action: null },
  { ...SAMPLE, illustration: 'bookings' },
  { ...SAMPLE, illustration: null },
  { title: 'No bookings yet' },
  {
    title: 'Nothing for "Goa" <in May> & June',
    message: 'Try other dates.',
    action: 'Clear "dates"',
  },
];

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('writes React with only the parts that are there', () => {
    expect(toReact({ title: 'No bookings yet' })).toBe(
      'import { EmptyState } from \'@sanketux/react\';\n\n<EmptyState\n  title="No bookings yet"\n/>',
    );
    expect(toReact(SAMPLE)).toContain("import { Button, EmptyState } from '@sanketux/react';");
    expect(toReact(SAMPLE)).toContain('action={<Button>Ask us about this destination</Button>}');
    expect(toReact(SAMPLE)).toContain('illustration="/illustrations/no-packages.svg"');
  });
});
