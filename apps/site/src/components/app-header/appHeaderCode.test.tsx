// The HTML the docs tell people to copy must match what the React component renders.
import { AppHeader } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon } from '../button/icons';
import {
  LOGO_SRC,
  MENU,
  normalise,
  SEARCH,
  SHARE,
  toHtml,
  toReact,
  TYPES,
  type HeaderConfig,
} from './appHeaderCode';

function render(input: HeaderConfig): string {
  const cfg = normalise(input);
  const icons = cfg.icons.map((i) => ({ icon: <Icon name={i.icon} />, label: i.label }));
  return renderToStaticMarkup(
    <AppHeader
      title={cfg.title}
      titleAs={cfg.titleAs}
      logo={
        cfg.type === 'logo' ? (
          <a href="/" aria-label="Caielum, home">
            <img src={LOGO_SRC} width={44} height={44} alt="" />
          </a>
        ) : undefined
      }
      onBack={cfg.back ? () => {} : undefined}
      action={cfg.action ? { label: cfg.action } : undefined}
      icons={icons.length ? (icons as Parameters<typeof AppHeader>[0]['icons']) : undefined}
      elevated={cfg.elevated}
      sticky={cfg.sticky}
    />,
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

// React 19 puts an image preload <link> before the header when it renders statically; the
// header is what is compared.
function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return describeNode(host.querySelector('header')!);
}

const shapes: Omit<HeaderConfig, 'type'>[] = [
  { title: 'Kerala backwaters', back: true, action: 'Share', icons: [SEARCH] },
  { title: 'Trips <& "more">', back: false, action: null, icons: [] },
  { title: 'Search', back: true, action: 'Done', icons: [SEARCH, MENU], elevated: true },
  { title: 'Payment', back: true, icons: [SHARE], titleAs: 'h2', sticky: true },
];
const cases = shapes.flatMap((shape) => TYPES.map((type) => ({ ...shape, type })));

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every type with back, action, one and two icons, escaping and modifiers', () => {
    expect(cases).toHaveLength(shapes.length * TYPES.length);
  });

  it('never gives the logo type a back button or a text action', () => {
    const html = toHtml({ type: 'logo', title: 'x', back: true, action: 'Share', icons: [MENU] });
    expect(html).not.toContain('Back');
    expect(html).not.toContain('cai-button');
    expect(html).toContain('cai-app-header__logo');
  });

  it('writes React with the icon imports it uses', () => {
    const code = toReact({ type: 'icon', title: 'Trips', back: true, icons: [SEARCH, MENU] });
    expect(code).toContain("import { MagnifyingGlass, List } from '@phosphor-icons/react';");
    expect(code).toContain('onBack={goBack}');
    expect(code).not.toContain('action=');
  });
});
