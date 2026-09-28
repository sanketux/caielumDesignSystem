// The HTML the docs tell people to copy must match what the React component renders.
import { InputField } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon } from '../button/icons';
import { CONTENTS, STATES, toHtml, type FieldConfig } from './inputFieldCode';

function render(cfg: FieldConfig): string {
  return renderToStaticMarkup(
    <InputField
      id={cfg.id}
      label={cfg.label}
      hideLabel={cfg.hideLabel}
      type={cfg.type ?? 'text'}
      placeholder={cfg.placeholder}
      defaultValue={cfg.content === 'filled' ? cfg.value : undefined}
      required={cfg.required}
      prefix={cfg.prefix ?? undefined}
      leadingIcon={cfg.leadingIcon ? <Icon name={cfg.leadingIcon} /> : undefined}
      trailingIcon={cfg.trailingIcon ? <Icon name={cfg.trailingIcon} /> : undefined}
      helperText={cfg.helperText ?? undefined}
      error={cfg.state === 'error' ? (cfg.error ?? 'Check this field.') : undefined}
      disabled={cfg.state === 'disabled'}
      readOnly={cfg.state === 'readonly'}
      showMessage={cfg.showMessage}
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

function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return describeNode(host.firstElementChild!);
}

const parts: Array<Partial<FieldConfig>> = [
  {},
  { required: true },
  { helperText: 'We reply within a day.' },
  { showMessage: false },
  { prefix: '+91', type: 'tel' },
  { leadingIcon: 'search', hideLabel: true },
  { trailingIcon: 'calendar' },
  { prefix: '+91', leadingIcon: 'mail', trailingIcon: 'pin', required: true, helperText: 'Help' },
];

const cases: FieldConfig[] = STATES.flatMap((state) =>
  CONTENTS.flatMap((content) =>
    parts.map((part) => ({
      id: 'field',
      label: 'Email <address> & "more"',
      placeholder: 'name@example.com',
      value: 'asha@example.com',
      error: 'Enter an email like name@example.com.',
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
