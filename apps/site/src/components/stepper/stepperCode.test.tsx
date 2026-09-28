// The HTML the docs tell people to copy must match what the React components render.
import { Stepper, StepperRow } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  rowHtml,
  rowsReact,
  toHtml,
  toReact,
  type StepperConfig,
  type StepperRowConfig,
} from './stepperCode';

const stepperProps = (cfg: StepperConfig) => ({
  defaultValue: cfg.value,
  min: cfg.min,
  max: cfg.max,
  disabled: cfg.disabled,
  name: cfg.name,
  decrementLabel: cfg.decrementLabel,
  incrementLabel: cfg.incrementLabel,
});

// A comparable description of an element: tag, attributes (classes as a set) and children.
// Icon internals are compared only by presence, and ids React makes are compared by use.
function describeNode(node: Node, ids: Map<string, string>): unknown {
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
        : a.value
            .split(' ')
            .map((v) => ids.get(v) ?? v)
            .join(' '),
    ]),
  );
  return {
    tag: el.tagName.toLowerCase(),
    attrs,
    children: Array.from(el.childNodes)
      .map((c) => describeNode(c, ids))
      .filter((c) => c !== null),
  };
}

function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  const ids = new Map(
    Array.from(host.querySelectorAll('[id]'), (el, i) => [el.id, `ID${i}`] as const),
  );
  return describeNode(host.firstElementChild!, ids);
}

const steppers: StepperConfig[] = [
  { label: 'Rooms', value: 2, min: 1, max: 4 },
  { label: 'Rooms', value: 1, min: 1, max: 4 },
  { label: 'Children', value: 4, min: 0, max: 4 },
  { label: 'Nights', value: 3, min: 1 },
  { label: 'Rooms', value: 2, min: 1, max: 4, disabled: true },
  {
    label: 'Kids "under" <5> & co',
    value: 0,
    min: 0,
    name: 'kids',
    decrementLabel: 'Remove a child',
    incrementLabel: 'Add a "child"',
  },
];

const rows: StepperRowConfig[] = [
  { id: 'adults', label: 'Adults', sublabel: '12 years and above', value: 2, min: 1, max: 9 },
  { id: 'rooms', label: 'Rooms', value: 1, min: 1, max: 4 },
  {
    id: 'infants',
    label: 'Infants <2>',
    sublabel: 'Under 2 & "free"',
    value: 0,
    min: 0,
    disabled: true,
    name: 'infants',
  },
];

describe('copied HTML matches the React components', () => {
  it.each(steppers.map((c) => [JSON.stringify(c), c] as const))('Stepper %s', (_, cfg) => {
    const react = renderToStaticMarkup(<Stepper aria-label={cfg.label} {...stepperProps(cfg)} />);
    expect(parse(toHtml(cfg))).toEqual(parse(react));
  });

  it.each(rows.map((c) => [JSON.stringify(c), c] as const))('StepperRow %s', (_, cfg) => {
    const react = renderToStaticMarkup(
      <StepperRow label={cfg.label} sublabel={cfg.sublabel} {...stepperProps(cfg)} />,
    );
    expect(parse(rowHtml(cfg))).toEqual(parse(react));
  });

  it('writes React with only the props that are set', () => {
    expect(toReact(steppers[3]!)).toBe(
      "import { Stepper } from '@sanketux/react';\n\n" +
        '<Stepper aria-label="Nights" defaultValue={3} min={1} />',
    );
    expect(rowsReact(rows[0]!)).toContain('  sublabel="12 years and above"\n');
  });
});
