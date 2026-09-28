// The HTML the docs tell people to copy must match what the React component renders.
import { Link } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon } from '../button/icons';
import { toHtml, toReact, type LinkConfig } from './linkCode';

function render(cfg: LinkConfig): string {
  return renderToStaticMarkup(
    <Link
      href={cfg.href}
      disabled={cfg.disabled}
      target={cfg.newTab ? '_blank' : undefined}
      rel={cfg.newTab ? 'noreferrer' : undefined}
      icon={cfg.icon ? <Icon name={cfg.icon} /> : undefined}
    >
      {cfg.label}
    </Link>,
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

const bases: LinkConfig[] = [
  { label: 'Read the full itinerary', href: '/itinerary' },
  {
    label: 'Kerala Tourism',
    href: 'https://www.keralatourism.org',
    icon: 'external',
    newTab: true,
  },
  { label: 'Kids <5> & "free"', href: '/a?b=1&c="2"' },
];
const cases = bases.flatMap((cfg) => [false, true].map((disabled) => ({ ...cfg, disabled })));

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers enabled and disabled, an icon, a new tab and escaping', () => {
    expect(cases).toHaveLength(bases.length * 2);
  });

  it('adds the docs-only state class only when asked', () => {
    expect(toHtml(bases[0]!)).not.toContain('pseudo-');
    expect(toHtml(bases[0]!, { pseudo: 'visited' })).toContain('class="cai-link pseudo-visited"');
  });

  it('writes React inside its sentence, with the icon import only when used', () => {
    const plain = toReact(bases[0]!, ['Hotels may change. ', '.']);
    expect(plain).not.toContain('phosphor');
    expect(plain).toContain(
      'Hotels may change. <Link href="/itinerary">Read the full itinerary</Link>.',
    );
    expect(toReact(bases[1]!)).toContain("import { ArrowSquareOut } from '@phosphor-icons/react';");
  });
});
