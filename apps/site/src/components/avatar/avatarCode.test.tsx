// The HTML the docs tell people to copy must match what the React component renders.
import { Avatar } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { avatarJsx, SIZES, toHtml, toReact, type AvatarConfig } from './avatarCode';

function render(cfg: AvatarConfig): string {
  return renderToStaticMarkup(
    <Avatar
      name={cfg.name}
      size={cfg.size}
      initials={cfg.initials}
      src={cfg.src ?? undefined}
      decorative={cfg.decorative}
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

// React 19 may put a <link rel="preload"> for the photo before the avatar, so find the avatar.
function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return describeNode(host.querySelector('.cai-avatar')!);
}

const people: Array<Omit<AvatarConfig, 'size'>> = [
  { name: 'Sanket Patil' },
  { name: 'Asha', src: '/people/asha.svg' },
  { name: 'Ravi "R" <Kumar> & co', decorative: true },
  { name: 'Caielum Travel', initials: 'CTX', src: '/a?b=1&c="2"', decorative: true },
];
const cases: AvatarConfig[] = SIZES.flatMap((size) => people.map((p) => ({ ...p, size })));

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every size with and without a photo, decorative and escaped', () => {
    expect(cases).toHaveLength(SIZES.length * people.length);
  });

  it('writes React with only the props that differ from the defaults', () => {
    expect(avatarJsx({ name: 'Sanket Patil', size: 'sm' })).toBe('<Avatar name="Sanket Patil" />');
    expect(
      toReact({ name: 'Asha Menon', size: 'lg', src: '/people/asha.svg', decorative: true }),
    ).toBe(
      "import { Avatar } from '@sanketux/react';\n\n" +
        '<Avatar name="Asha Menon" src="/people/asha.svg" size="lg" decorative />',
    );
    expect(avatarJsx({ name: 'Ravi "R"', size: 'md' })).toBe(
      '<Avatar name={"Ravi \\"R\\""} size="md" />',
    );
  });
});
