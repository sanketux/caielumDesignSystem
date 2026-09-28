// The HTML the docs tell people to copy must match what the React component renders.
import { Button, IconButton } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { INTENTS, SIZES, toHtml, type ButtonConfig, type State } from './buttonCode';
import { Icon } from './icons';

function render(cfg: ButtonConfig): string {
  const common = {
    intent: cfg.intent,
    size: cfg.size,
    loading: cfg.state === 'loading',
    disabled: cfg.state === 'disabled',
    type: cfg.type,
  };
  if (cfg.content === 'icon') {
    return renderToStaticMarkup(
      <IconButton {...common} icon={<Icon name={cfg.icon ?? 'arrow'} />} aria-label={cfg.label} />,
    );
  }
  return renderToStaticMarkup(
    <Button
      {...common}
      iconLeft={cfg.iconLeft ? <Icon name={cfg.iconLeft} /> : undefined}
      iconRight={cfg.iconRight ? <Icon name={cfg.iconRight} /> : undefined}
    >
      {cfg.label}
    </Button>,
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
  const attrs = Object.fromEntries(
    Array.from(el.attributes).map((a) => [
      a.name,
      a.name === 'class' ? a.value.split(/\s+/).filter(Boolean).sort().join(' ') : a.value,
    ]),
  );
  if (el.tagName.toLowerCase() === 'svg') return { tag: 'svg' };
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

const states: State[] = ['default', 'loading', 'disabled'];
const contents: Array<Partial<ButtonConfig>> = [
  { content: 'label' },
  { content: 'label', iconLeft: 'plus' },
  { content: 'label', iconRight: 'arrow' },
  { content: 'label', iconLeft: 'plus', iconRight: 'arrow' },
  { content: 'icon', icon: 'arrow' },
];

const cases: ButtonConfig[] = INTENTS.flatMap((intent) =>
  SIZES.flatMap((size) =>
    states.flatMap((state) =>
      contents.map((content) => ({
        intent,
        size,
        state,
        label: 'Send <enquiry> & "more"',
        content: 'label' as const,
        ...content,
      })),
    ),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('matches for submit buttons', () => {
    const cfg: ButtonConfig = {
      intent: 'primary',
      size: 'md',
      content: 'label',
      label: 'Send',
      type: 'submit',
    };
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every combination', () => {
    expect(cases).toHaveLength(4 * 4 * 3 * 5);
  });
});
