// The HTML the docs tell people to copy must match what the React component renders.
import { BottomSheet, Button, Checkbox, Radio } from '@sanketux/react';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { toHtml, toPreview, type SheetConfig } from './bottomSheetCode';
import { checkboxGroup, radioGroup, REGIONS, TIERS } from './sheetExamples';

function render(cfg: SheetConfig, content: ReactNode, showClose = true): string {
  return renderToStaticMarkup(
    <BottomSheet
      id={cfg.id}
      open={false}
      onClose={() => {}}
      title={cfg.title}
      subtitle={cfg.subtitle}
      size={cfg.size}
      hideHeader={cfg.hideHeader}
      showClose={showClose}
      showGrabber={cfg.showGrabber}
      footer={cfg.footer ? <Button size="lg">{cfg.footer}</Button> : undefined}
    >
      {content}
    </BottomSheet>,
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

// HTML has no drag, so its markup is React's without the drag handles' class.
const withoutDrag = (html: string) => html.replace(' cai-bottom-sheet--draggable', '');

const text = {
  html: '<p>Standard, Deluxe or Luxury.</p>',
  react: <p>Standard, Deluxe or Luxury.</p>,
};

const cases: SheetConfig[] = (['compact', 'tall'] as const).flatMap((size) =>
  [false, true].flatMap((hideHeader) =>
    [true, false].flatMap((showGrabber) =>
      [undefined, 'Every tier is a full trip. The difference is <where> you "stay".'].flatMap(
        (subtitle) =>
          [undefined, 'Apply'].map((footer) => ({
            id: 'tier-sheet',
            size,
            title: 'Choose your tier & stay',
            subtitle,
            hideHeader,
            showGrabber,
            footer,
          })),
      ),
    ),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg, text.html))).toEqual(parse(withoutDrag(render(cfg, text.react))));
  });

  it('covers both sizes and every optional part', () => {
    expect(cases).toHaveLength(2 * 2 * 2 * 2 * 2);
  });

  it('matches for a group of radios in the inset', () => {
    const cfg: SheetConfig = { id: 'tier-sheet', size: 'compact', title: 'Choose your tier' };
    const content = (
      <div className="cai-bottom-sheet__inset" role="radiogroup" aria-labelledby="tier-sheet-title">
        {TIERS.map((c) => (
          <Radio
            key={c.value}
            label={c.label}
            name="tier"
            value={c.value}
            defaultChecked={c.checked}
          />
        ))}
      </div>
    );
    expect(parse(toHtml(cfg, radioGroup('tier-sheet', 'tier', TIERS).html))).toEqual(
      parse(withoutDrag(render(cfg, content))),
    );
  });

  it('matches for a group of checkboxes in the inset', () => {
    const cfg: SheetConfig = {
      id: 'filters',
      size: 'tall',
      title: 'Regions',
      footer: 'Show trips',
    };
    const content = (
      <div className="cai-bottom-sheet__inset" role="group" aria-labelledby="filters-title">
        {REGIONS.map((c) => (
          <Checkbox
            key={c.value}
            label={c.label}
            name="regions"
            value={c.value}
            defaultChecked={c.checked}
          />
        ))}
      </div>
    );
    expect(parse(toHtml(cfg, checkboxGroup('filters', 'regions', REGIONS).html))).toEqual(
      parse(withoutDrag(render(cfg, content))),
    );
  });

  it('draws the docs preview as React does, with the close button hidden behind the grabber', () => {
    const cfg: SheetConfig = { id: 'tier-sheet', size: 'compact', title: 'Choose your tier' };
    const preview = parse(
      toPreview(cfg, text.html).replace(/^<div/, '<dialog').replace(/div>$/, 'dialog>'),
    );
    const withId = parse(
      withoutDrag(render(cfg, text.react, false)).replace(' id="tier-sheet"', ''),
    );
    expect(preview).toEqual(withId);
  });
});
