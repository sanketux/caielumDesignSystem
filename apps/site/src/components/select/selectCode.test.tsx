// The field markup the docs draw and copy must match what the React component renders.
import { Select } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DESTINATIONS } from '../listbox/listboxCode';
import { DEFAULT_ERROR, fieldHtml, toHtml, type SelectConfig } from './selectCode';

function render(cfg: SelectConfig): string {
  return renderToStaticMarkup(
    <Select
      id={cfg.id}
      label={cfg.label}
      labelPosition={cfg.labelPosition}
      options={cfg.options.map((o) => ({ value: o.value, label: o.label, meta: o.meta }))}
      defaultValue={cfg.value ?? null}
      placeholder={cfg.placeholder}
      helperText={cfg.helperText}
      error={cfg.state === 'error' ? (cfg.error ?? DEFAULT_ERROR) : cfg.error}
      required={cfg.required}
      disabled={cfg.disabled || cfg.state === 'disabled'}
      name={cfg.name}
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
  const root = host.firstElementChild!;
  // The list lives in a bottom sheet or popover after the message; the field ends before it.
  if (root.lastElementChild?.matches('dialog, [popover]')) root.lastElementChild.remove();
  return describeNode(root);
}

const base: SelectConfig = { id: 'dest', label: 'Destination <& "more">', options: DESTINATIONS };
const parts: Array<Partial<SelectConfig>> = [
  {},
  { value: 'kerala' },
  { required: true },
  { helperText: 'We plan the whole trip.' },
  { helperText: 'We plan the whole trip.', error: 'Choose a destination' },
  { placeholder: 'Where to?' },
  { name: 'destination', value: 'kutch' },
];
const cases: SelectConfig[] = (['above', 'inset'] as const).flatMap((labelPosition) =>
  (['default', 'error', 'disabled'] as const).flatMap((state) =>
    parts.map((part) => ({ ...base, labelPosition, state, ...part })),
  ),
);

describe('field markup matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c).slice(0, 160), c] as const))('%s', (_, cfg) => {
    expect(parse(fieldHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers both label positions, the states React takes as props, and each part', () => {
    expect(cases).toHaveLength(2 * 3 * parts.length);
  });
});

describe('native select for HTML pages', () => {
  it('uses the same wrapper, label and message as the React field', () => {
    const cfg: SelectConfig = { ...base, required: true, helperText: 'Help', value: 'kerala' };
    const host = document.createElement('div');
    host.innerHTML = toHtml(cfg);
    const select = host.querySelector('select')!;
    expect(host.firstElementChild!.className).toBe('cai-input-field cai-select');
    expect(select.className).toBe('cai-select__field');
    expect(select.required).toBe(true);
    expect(select.value).toBe('kerala');
    expect(select.getAttribute('aria-describedby')).toBe('dest-message');
    expect(host.querySelector('label')!.htmlFor).toBe('dest');
    expect(host.querySelector('.cai-input-field__message')!.textContent).toBe('Help');
    // The placeholder can be shown but not picked again.
    expect(select.options[0]!.disabled).toBe(true);
    expect(select.options[0]!.value).toBe('');
  });

  it('starts on the placeholder when nothing is chosen, and marks errors', () => {
    const host = document.createElement('div');
    host.innerHTML = toHtml({ ...base, labelPosition: 'inset', state: 'error' });
    const select = host.querySelector('select')!;
    expect(select.value).toBe('');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(host.querySelector<HTMLLabelElement>('.cai-select__inset-label')!.htmlFor).toBe('dest');
    expect(host.querySelector('.cai-input-field__message')!.textContent).toBe(DEFAULT_ERROR);
  });
});
