// The HTML the docs tell people to copy must match what the React component renders.
import { Scrim } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { toHtml, toReact, toScript } from './scrimCode';

function describeNode(el: Element): unknown {
  return {
    tag: el.tagName.toLowerCase(),
    attrs: Object.fromEntries(Array.from(el.attributes).map((a) => [a.name, a.value])),
    children: Array.from(el.children).map(describeNode),
  };
}

function parse(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return describeNode(host.firstElementChild!);
}

describe('copied HTML matches the React component', () => {
  it.each([true, false])('open: %s', (open) => {
    expect(parse(toHtml({ open }))).toEqual(
      parse(renderToStaticMarkup(<Scrim open={open} onDismiss={() => {}} />)),
    );
  });

  it('closes on a click only when asked to', () => {
    expect(toReact({ open: true, dismissible: true })).toContain(
      '<Scrim open={open} onDismiss={() => setOpen(false)} />',
    );
    expect(toReact({ open: false, dismissible: false })).toContain('<Scrim open={open} />');
    expect(toScript({ dismissible: true })).toContain("scrim.addEventListener('click'");
    expect(toScript({ dismissible: false })).not.toContain("scrim.addEventListener('click'");
  });
});
