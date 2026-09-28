// The HTML the docs tell people to copy must match what the React component renders.
import { OtpInput } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PROMPT, SAMPLE, STATUSES, toHtml, toReact, toScript, type OtpConfig } from './otpCode';

function render(cfg: OtpConfig): string {
  return renderToStaticMarkup(
    <OtpInput
      id={cfg.id}
      length={cfg.length}
      defaultValue={cfg.value}
      status={cfg.status}
      prompt={cfg.prompt}
      label={cfg.label}
      onChangeNumber={cfg.change ? () => {} : undefined}
      message={cfg.message}
      showMessage={cfg.showMessage}
      countdown={cfg.countdown}
      onResend={cfg.resend ? () => {} : undefined}
      disabled={cfg.disabled}
    />,
  );
}

// A comparable description of an element: tag, attributes (classes as a set) and children.
// React writes value="" on an empty field; the copied HTML leaves it out, which is the same.
function describeNode(node: Node): unknown {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    return text ? text : null;
  }
  const el = node as Element;
  const attrs = Object.fromEntries(
    Array.from(el.attributes)
      .filter((a) => !(a.name === 'value' && a.value === ''))
      .map((a) => [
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

const shapes: Omit<OtpConfig, 'id' | 'status'>[] = [
  {},
  {
    prompt: PROMPT,
    change: true,
    message: 'Enter your mobile number first',
    countdown: 'Resend in 23s',
  },
  { prompt: 'Code for <you> & "them"', value: '48', showMessage: false },
  { label: 'Booking code', length: 4, value: '12345', resend: true, countdown: 'Resend in 0s' },
  { value: SAMPLE, message: 'Checking the code', resend: true },
  { prompt: PROMPT, disabled: true, message: 'Enter your mobile number first' },
];
const cases: OtpConfig[] = shapes.flatMap((shape, i) =>
  STATUSES.map((status) => ({ ...shape, id: `otp-${i}-${status}`, status })),
);

describe('copied HTML matches the React component', () => {
  it.each(cases.map((c) => [JSON.stringify(c).slice(0, 160), c] as const))('%s', (_, cfg) => {
    expect(parse(toHtml(cfg))).toEqual(parse(render(cfg)));
  });

  it('covers every status with prompts, lengths, messages, resend and disabled', () => {
    expect(cases).toHaveLength(shapes.length * STATUSES.length);
  });

  it('adds the docs-only focus class only when asked', () => {
    expect(toHtml({ id: 'a' })).not.toContain('pseudo-focus');
    expect(toHtml({ id: 'a' }, { focus: true })).toContain('cai-otp__input pseudo-focus');
  });

  it('writes a script that fills the boxes and spreads a paste', () => {
    const script = toScript();
    expect(script).toContain("addEventListener('paste'");
    expect(script).toContain('cai-otp__box--active');
  });

  it('writes React with only the props that differ from the defaults', () => {
    expect(toReact({ id: 'a' })).toContain('onComplete={verify}');
    const error = toReact({ id: 'a', prompt: PROMPT, change: true, status: 'error', resend: true });
    expect(error).toContain('status="error"');
    expect(error).toContain('onChangeNumber={editNumber}');
    expect(error).toContain('onResend={resend}');
    expect(error).not.toContain('onComplete');
  });
});
