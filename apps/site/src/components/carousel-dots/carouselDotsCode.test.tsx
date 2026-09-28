// The HTML the docs tell people to copy must match what the React component renders.
import { CarouselDots } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { dotsJsx, toHtml, toReact, type CarouselDotsConfig } from './carouselDotsCode';

function render(cfg: CarouselDotsConfig): string {
  return renderToStaticMarkup(
    <CarouselDots active={cfg.active} count={cfg.count} label={cfg.label} />,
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
  return describeNode(host.querySelector('.cai-carousel-dots')!);
}

const cases: CarouselDotsConfig[] = [
  ...Array.from({ length: 6 }, (_, i) => ({ active: i + 1 })),
  { active: 1, count: 3 },
  { active: 4, count: 4 },
  { active: 2, label: 'Photo 2 of 6: "the houseboat" <Alleppey> & co' },
];

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('writes React with only the props that differ from the defaults', () => {
    expect(dotsJsx({ active: 2 })).toBe('<CarouselDots active={2} />');
    expect(dotsJsx({ active: 2, count: 6 })).toBe('<CarouselDots active={2} />');
    expect(toReact({ active: 1, count: 3, label: 'Photo 1 of 3' })).toBe(
      "import { CarouselDots } from '@sanketux/react';\n\n" +
        '<CarouselDots active={1} count={3} label="Photo 1 of 3" />',
    );
    expect(dotsJsx({ active: 1, label: 'Say "hi"' })).toBe(
      '<CarouselDots active={1} label={"Say \\"hi\\""} />',
    );
  });
});
