// The HTML the docs tell people to copy must match what the React component renders.
import { Textarea } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CONTENTS, STATES, toHtml, type TextareaConfig } from './textareaCode';

function render(cfg: TextareaConfig): string {
  return renderToStaticMarkup(
    <Textarea
      id={cfg.id}
      label={cfg.label}
      hideLabel={cfg.hideLabel}
      placeholder={cfg.placeholder}
      defaultValue={cfg.content === 'filled' ? cfg.value : undefined}
      required={cfg.required}
      helperText={cfg.helperText ?? undefined}
      error={cfg.state === 'error' ? (cfg.error ?? 'Check this field.') : undefined}
      disabled={cfg.state === 'disabled'}
      readOnly={cfg.state === 'readonly'}
      showMessage={cfg.showMessage}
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

const parts: Array<Partial<TextareaConfig>> = [
  {},
  { required: true },
  { helperText: 'Anything that would help us plan.' },
  { showMessage: false },
  { hideLabel: true },
  { required: true, helperText: 'Help', value: 'Line one\nLine <two> & "three"' },
];

const cases: TextareaConfig[] = STATES.flatMap((state) =>
  CONTENTS.flatMap((content) =>
    parts.map((part) => ({
      id: 'field',
      label: 'Special <requests> & "more"',
      placeholder: 'Dietary needs, mobility, dates you cannot move',
      value: 'Vegetarian meals, and a ground-floor room.',
      error: 'Tell us a little about your trip.',
      state,
      content,
      ...part,
    })),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every state, content and optional part', () => {
    expect(cases).toHaveLength(6 * 2 * parts.length);
  });
});
