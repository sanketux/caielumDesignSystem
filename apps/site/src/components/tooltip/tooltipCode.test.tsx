// The HTML the docs tell people to copy must match what the React component renders.
import { IconButton, Tooltip } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon } from '../button/icons';
import { PLACEMENTS, toHtml, toReact, type TooltipConfig } from './tooltipCode';

function render(cfg: TooltipConfig): string {
  return renderToStaticMarkup(
    <Tooltip label={cfg.label} placement={cfg.placement}>
      <IconButton
        intent="tertiary"
        size="sm"
        icon={<Icon name={cfg.trigger.icon} />}
        aria-label={cfg.trigger.label}
      />
    </Tooltip>,
  );
}

// A comparable description of an element: tag, attributes (classes as a set) and children.
// Icon internals are compared only by presence, and the id React makes is compared by use.
function describeNode(node: Node, id: string): unknown {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    return text ? text : null;
  }
  const el = node as Element;
  if (el.tagName.toLowerCase() === 'svg') return { tag: 'svg' };
  const attrs = Object.fromEntries(
    Array.from(el.attributes).map((a) => [
      a.name,
      a.name === 'class'
        ? a.value.split(/\s+/).filter(Boolean).sort().join(' ')
        : a.value === id
          ? 'ID'
          : a.value,
    ]),
  );
  return {
    tag: el.tagName.toLowerCase(),
    attrs,
    children: Array.from(el.childNodes)
      .map((c) => describeNode(c, id))
      .filter((c) => c !== null),
  };
}

function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  const tip = host.querySelector('[role="tooltip"]')!;
  return describeNode(host.firstElementChild!, tip.id);
}

const labels = ['Same category or better', 'Kids <5> & "infants" stay free'];
const cases: TooltipConfig[] = PLACEMENTS.flatMap((placement) =>
  labels.map((label) => ({
    label,
    placement,
    id: 'tip-similar',
    trigger: { label: 'About “or similar”', icon: 'info' as const },
  })),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every placement, with escaping', () => {
    expect(cases).toHaveLength(PLACEMENTS.length * labels.length);
  });

  it('writes React with the placement only when it is not top', () => {
    const top = toReact(cases[0]!);
    expect(top).toContain('<Tooltip label="Same category or better">');
    expect(top).toContain("import { Info } from '@phosphor-icons/react';");
    expect(toReact(cases[2]!)).toContain('placement="bottom"');
  });
});
