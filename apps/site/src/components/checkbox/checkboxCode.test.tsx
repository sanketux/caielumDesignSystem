// The HTML the docs tell people to copy must match what the React component renders.
import { Checkbox } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STATES, toHtml, type CheckboxConfig } from './checkboxCode';

function render(cfg: CheckboxConfig): string {
  return renderToStaticMarkup(
    <Checkbox
      id={cfg.id}
      label={cfg.label}
      hideLabel={cfg.hideLabel}
      name={cfg.name}
      value={cfg.value}
      defaultChecked={cfg.checked}
      disabled={cfg.state === 'disabled'}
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
  return describeNode(host.firstElementChild!);
}

const parts: Array<Partial<CheckboxConfig>> = [
  {},
  { hideLabel: true },
  { name: 'types', value: 'honeymoon' },
  { id: 'terms' },
];

const cases: CheckboxConfig[] = STATES.flatMap((state) =>
  [false, true].flatMap((checked) =>
    parts.map((part) => ({ label: 'Kids <paradise> & "more"', state, checked, ...part })),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every state, checked or not, and each optional part', () => {
    expect(cases).toHaveLength(4 * 2 * parts.length);
  });
});
