// The HTML the docs tell people to copy must match what the React component renders.
import { Alert } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { INTENTS, toHtml, toReact, type AlertConfig } from './alertCode';

function render(cfg: AlertConfig): string {
  return renderToStaticMarkup(
    <Alert
      intent={cfg.intent}
      title={cfg.title}
      showIcon={cfg.showIcon}
      toast={cfg.toast}
      onDismiss={cfg.toast ? () => {} : undefined}
      role={cfg.role}
    >
      {cfg.message}
    </Alert>,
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

const cases: AlertConfig[] = INTENTS.flatMap((intent) =>
  [undefined, 'Hotels may be <substituted> & "moved".'].flatMap((title) =>
    [true, false].flatMap((showIcon) =>
      [false, true].map((toast) => ({
        intent,
        title,
        message: 'If a listed hotel is unavailable, we move you & tell you <first>.',
        showIcon,
        toast,
        role: toast ? ('status' as const) : undefined,
      })),
    ),
  ),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c).slice(0, 160), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every intent, with and without a title and icon, inline and as a toast', () => {
    expect(cases).toHaveLength(4 * 2 * 2 * 2);
  });

  it('writes React with state only for a toast', () => {
    expect(toReact({ intent: 'info', message: 'Hi' })).not.toContain('useState');
    expect(toReact({ intent: 'positive', message: 'Sent', toast: true })).toContain(
      'onDismiss={() => setShown(false)}',
    );
  });
});
