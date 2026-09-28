// The HTML the docs tell people to copy must match what the React component renders.
import { Button, Dialog } from '@sanketux/react';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { toHtml, toJsx, toPreview, toReact, type DialogConfig } from './dialogCode';

function render(cfg: DialogConfig, content?: ReactNode): string {
  return renderToStaticMarkup(
    <Dialog
      id={cfg.id}
      open={false}
      onClose={() => {}}
      title={cfg.title}
      subtitle={cfg.subtitle}
      size={cfg.size}
      showClose={cfg.showClose}
      alert={cfg.alert}
      footer={
        cfg.footer ? (
          <>
            {cfg.footer.secondary && <Button intent="secondary">{cfg.footer.secondary}</Button>}
            <Button>{cfg.footer.primary}</Button>
          </>
        ) : undefined
      }
    >
      {content}
    </Dialog>,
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

const text = {
  html: "<p>You've answered 6 of 9 questions.</p>",
  react: <p>You&apos;ve answered 6 of 9 questions.</p>,
};

const footers: DialogConfig['footer'][] = [
  undefined,
  { primary: 'Keep going' },
  { secondary: 'Leave & <start again>', primary: 'Keep going' },
];

const cases = (['sm', 'md', 'lg'] as const).flatMap((size) =>
  [undefined, 'Your answers won\'t be <saved>. You\'d "start" again.'].flatMap((subtitle) =>
    [false, true].flatMap((showClose) =>
      [false, true].flatMap((body) =>
        footers.map((footer) => ({
          cfg: {
            id: 'leave',
            size,
            title: 'Leave building your "personalised" trip & <start>?',
            subtitle,
            showClose,
            footer,
          } satisfies DialogConfig,
          body,
        })),
      ),
    ),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', (_, { cfg, body }) => {
    expect(parse(toHtml(cfg, body ? text.html : undefined))).toEqual(
      parse(render(cfg, body ? text.react : undefined)),
    );
  });

  it('covers every size and optional part', () => {
    expect(cases).toHaveLength(3 * 2 * 2 * 2 * 3);
  });

  it('matches as an alert dialog', () => {
    const cfg: DialogConfig = { id: 'leave', size: 'sm', title: 'Leave?', alert: true };
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('draws the docs preview as React does, as a picture rather than a dialog', () => {
    const cfg: DialogConfig = {
      id: 'leave',
      size: 'md',
      title: 'Leave?',
      showClose: true,
      footer: { primary: 'Keep going' },
    };
    const preview = toPreview(cfg, text.html);
    expect(preview.startsWith('<div ')).toBe(true);
    expect(preview).not.toContain('id="leave"');
    expect(
      parse(preview.replace(/^<div/, '<dialog id="leave"').replace(/div>$/, 'dialog>')),
    ).toEqual(parse(render(cfg, text.react)));
  });

  it('writes a complete React snippet, with no body for a confirmation', () => {
    const cfg: DialogConfig = {
      id: 'leave',
      size: 'sm',
      title: 'Leave?',
      footer: { secondary: 'Leave', primary: 'Keep going' },
    };
    expect(toJsx(cfg)).toMatch(/^<Dialog\n[\s\S]*\n\/>$/);
    const code = toReact(cfg, undefined, 'Exit');
    expect(code).toContain("import { Button, Dialog } from '@sanketux/react';");
    expect(code).toContain('<Button intent="secondary" onClick={() => setOpen(false)}>');
    expect(code).not.toContain('useRef');
  });

  it('focuses the safe choice on open when asked, in both formats but not in pictures', () => {
    const cfg: DialogConfig = {
      id: 'leave',
      size: 'sm',
      title: 'Leave?',
      footer: { secondary: 'Leave', primary: 'Keep going' },
      focusPrimary: true,
    };
    const code = toReact(cfg, undefined, 'Exit');
    expect(code).toContain("import { useRef, useState } from 'react';");
    expect(code).toContain('const safe = useRef<HTMLButtonElement>(null);');
    expect(code).toContain('initialFocus={safe}');
    expect(code).toContain('<Button ref={safe} onClick={() => setOpen(false)}>');
    const host = document.createElement('div');
    host.innerHTML = toHtml(cfg);
    expect(host.querySelector('[autofocus]')?.textContent?.trim()).toBe('Keep going');
    expect(toPreview(cfg)).not.toContain('autofocus');
  });
});
