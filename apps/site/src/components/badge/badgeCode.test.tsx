// The HTML the docs tell people to copy must match what the React component renders.
import { Badge } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon, type IconKey } from '../button/icons';
import { INTENTS, toHtml, toReact, type BadgeConfig } from './badgeCode';

function render(cfg: BadgeConfig): string {
  return renderToStaticMarkup(
    <Badge intent={cfg.intent} icon={cfg.icon ? <Icon name={cfg.icon} /> : undefined}>
      {cfg.label}
    </Badge>,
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

const labels = ['Confirmed', 'Kids <under> 5 & "free"'];
const icons: Array<IconKey | null> = [null, 'star', 'clock'];
const cases: BadgeConfig[] = INTENTS.flatMap((intent) =>
  labels.flatMap((label) => icons.map((icon) => ({ intent, label, icon }))),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every intent, with and without an icon, and escaping', () => {
    expect(cases).toHaveLength(INTENTS.length * labels.length * icons.length);
  });

  it('writes React with the icon import only when one is used', () => {
    expect(toReact({ intent: 'neutral', label: 'Draft' })).not.toContain('phosphor');
    const two = toReact(
      { intent: 'promotional', label: 'Best seller', icon: 'star' },
      { intent: 'positive', label: 'Confirmed', icon: 'star' },
    );
    expect(two).toContain("import { Star } from '@phosphor-icons/react';");
    expect(two).toContain('<Badge intent="promotional" icon={<Star />}>Best seller</Badge>');
  });
});
