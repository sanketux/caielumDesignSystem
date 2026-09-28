// The HTML the docs tell people to copy must match what the React component renders.
import { SegmentedControl } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DATES, TIERS, toHtml, toReact, type SegmentedConfig } from './segmentedCode';

function render(cfg: SegmentedConfig): string {
  return renderToStaticMarkup(
    <SegmentedControl
      label={cfg.label}
      name={cfg.name}
      options={cfg.options}
      defaultValue={cfg.value}
      disabled={cfg.disabled}
      required={cfg.required}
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

const lists = [
  TIERS,
  TIERS.slice(0, 3),
  DATES,
  TIERS.map((t) => (t.value === 'luxury' ? { ...t, disabled: true } : t)),
  [{ value: 'a&b', label: 'Kids <paradise> & "more"', sublabel: '₹1 <per> "day"' }, ...DATES],
];

const cases: SegmentedConfig[] = lists.flatMap((options) =>
  [undefined, options[0]!.value].flatMap((value) =>
    [false, true].flatMap((disabled) =>
      [false, true].map((required) => ({
        label: 'Hotel "tier" & <price>',
        name: 'tier',
        options,
        value,
        disabled,
        required,
      })),
    ),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c).slice(0, 180), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers four, three and two options, prices or none, and each flag', () => {
    expect(cases).toHaveLength(lists.length * 2 * 2 * 2);
  });

  it('keeps a space between the label and the price, so they are read as two words', () => {
    const host = document.createElement('div');
    host.innerHTML = render({ label: 'Tier', name: 'tier', options: TIERS });
    expect(host.querySelector('label')!.textContent).toBe('Standard ₹22,400');
  });

  it('writes a complete React snippet', () => {
    const code = toReact({ label: 'Hotel tier', name: 'tier', options: TIERS, value: 'standard' });
    expect(code).toContain("import { SegmentedControl } from '@sanketux/react';");
    expect(code).toContain("{ value: 'standard', label: 'Standard', sublabel: '₹22,400' },");
    expect(code).toContain('defaultValue="standard"');
  });
});
