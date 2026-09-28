// The HTML the docs tell people to copy must match what the React component renders.
import { Chip } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon } from '../button/icons';
import { chipHtml, THEMES, toReact, toScript, type ChipItem } from './chipCode';

function render(item: ChipItem, on: boolean, disabled: boolean): string {
  return renderToStaticMarkup(
    <Chip
      defaultSelected={on}
      disabled={disabled}
      icon={item.icon ? <Icon name={item.icon} /> : undefined}
    >
      {item.label}
    </Chip>,
  );
}

// A comparable description of an element: tag, attributes (classes as a set) and children.
// Icon internals are compared only by presence; their drawing is not part of the contract.
function describeNode(node: Node): unknown {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    return text ? text : null;
  }
  const el = node as Element;
  if (el.tagName.toLowerCase() === 'svg') return { tag: 'svg' };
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

const items: ChipItem[] = [
  THEMES[0]!,
  { value: 'near', label: 'Near me', icon: 'pin' },
  { value: 'odd', label: 'Kids <5> & "free"', icon: 'heart' },
];
const cases = items.flatMap((item) =>
  [false, true].flatMap((on) => [false, true].map((disabled) => ({ item, on, disabled }))),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, { item, on, disabled }) => {
    expect(parse(chipHtml(item, on, { disabled }))).toEqual(parse(render(item, on, disabled)));
  });

  it('covers off and on, disabled, an icon and escaping', () => {
    expect(cases).toHaveLength(items.length * 4);
  });

  it('writes a script that turns the others off only for one at a time', () => {
    expect(toScript({})).not.toContain('One at a time');
    expect(toScript({ single: true })).toContain('One at a time');
  });

  it('writes React with state only for one at a time', () => {
    const several = toReact({ label: 'Themes', chips: THEMES, selected: ['hills'] });
    expect(several).not.toContain('useState');
    expect(several).toContain('<Chip defaultSelected>Hills</Chip>');
    const one = toReact({ label: 'Themes', chips: THEMES, selected: ['hills'], single: true });
    expect(one).toContain("useState('hills')");
    expect(one).toContain("selected={theme === 'beaches'}");
  });
});
