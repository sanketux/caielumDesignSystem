// The HTML the docs tell people to copy must match what the React component renders.
import { Progress } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { progressJsx, toHtml, toReact, type ProgressConfig } from './progressCode';

function render(cfg: ProgressConfig): string {
  return renderToStaticMarkup(
    <Progress label={cfg.label} value={cfg.value} steps={cfg.steps} valueText={cfg.valueText} />,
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

const cases: ProgressConfig[] = [
  ...Array.from({ length: 9 }, (_, value) => ({ label: 'Trip builder', value })),
  { label: 'Checkout', value: 1, steps: 3 },
  { label: 'Checkout', value: 2, steps: 3 },
  { label: 'Visa "fast" <form> & co', value: 4, steps: 6, valueText: 'Question 4 of 6: "dates"' },
];

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('writes React with only the props that differ from the defaults', () => {
    expect(progressJsx({ label: 'Trip builder', value: 3 })).toBe(
      '<Progress label="Trip builder" value={3} />',
    );
    expect(progressJsx({ label: 'Trip builder', value: 3, steps: 8 })).toBe(
      '<Progress label="Trip builder" value={3} />',
    );
    expect(toReact({ label: 'Checkout', value: 1, steps: 3, valueText: 'Payment' })).toBe(
      "import { Progress } from '@sanketux/react';\n\n" +
        '<Progress label="Checkout" value={1} steps={3} valueText="Payment" />',
    );
    expect(progressJsx({ label: 'Say "hi"', value: 0 })).toBe(
      '<Progress label={"Say \\"hi\\""} value={0} />',
    );
  });
});
