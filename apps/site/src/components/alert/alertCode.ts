// One description of an alert, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// alertCode.test.tsx checks the HTML against what the React component renders.

export type AlertIntent = 'info' | 'positive' | 'notice' | 'negative';

export interface AlertConfig {
  intent: AlertIntent;
  title?: string;
  message: string;
  showIcon?: boolean;
  /** A toast: the close button, elevation 2 and a 420 cap. */
  toast?: boolean;
  role?: 'status' | 'alert';
}

export const INTENTS: AlertIntent[] = ['info', 'positive', 'notice', 'negative'];
export const INTENT_NAMES: Record<AlertIntent, string> = {
  info: 'Info',
  positive: 'Positive',
  notice: 'Notice',
  negative: 'Negative',
};
/** What screen readers hear for each icon. */
export const ICON_LABELS: Record<AlertIntent, string> = {
  info: 'Information',
  positive: 'Success',
  notice: 'Warning',
  negative: 'Error',
};

/** Phosphor glyphs, regular, as the component's glyphs draw them. */
const GLYPHS: Record<AlertIntent | 'close', string> = {
  info: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z',
  positive:
    'M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z',
  notice:
    'M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z',
  negative:
    'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z',
  close:
    'M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);
const jsxText = (s: string) => (/[{}<>]/.test(s) ? `{${JSON.stringify(s)}}` : s);
const svg = (d: string) =>
  `<svg viewBox="0 0 256 256" fill="currentColor"><path d="${d}"></path></svg>`;

/** The markup. */
export function toHtml(cfg: AlertConfig): string {
  const classes = ['cai-alert'];
  if (cfg.intent !== 'info') classes.push(`cai-alert--${cfg.intent}`);
  if (cfg.toast) classes.push('cai-alert--toast');
  const attrs = [`class="${classes.join(' ')}"`];
  if (cfg.role) attrs.push(`role="${cfg.role}"`);
  return [
    `<div ${attrs.join(' ')}>`,
    ...(cfg.showIcon === false
      ? []
      : [
          `  <span class="cai-icon cai-icon--lg cai-alert__icon" role="img" aria-label="${ICON_LABELS[cfg.intent]}">${svg(GLYPHS[cfg.intent])}</span>`,
        ]),
    '  <div class="cai-alert__copy">',
    ...(cfg.title ? [`    <p class="cai-alert__title">${escapeHtml(cfg.title)}</p>`] : []),
    `    <p class="cai-alert__message">${escapeHtml(cfg.message)}</p>`,
    '  </div>',
    ...(cfg.toast
      ? [
          '  <button type="button" class="cai-alert__close" aria-label="Dismiss">',
          `    <span class="cai-icon cai-icon--lg" aria-hidden="true">${svg(GLYPHS.close)}</span>`,
          '  </button>',
        ]
      : []),
    '</div>',
  ].join('\n');
}

/** The script an HTML page needs for a toast: the close button removes it. */
export function toScript(): string {
  return [
    '<script>',
    "  document.querySelectorAll('.cai-alert__close').forEach((button) => {",
    "    button.addEventListener('click', () => button.closest('.cai-alert').remove());",
    '  });',
    '</script>',
  ].join('\n');
}

/** The Alert element on its own. */
export function toJsx(cfg: AlertConfig): string {
  const props: string[] = [];
  if (cfg.intent !== 'info') props.push(`intent="${cfg.intent}"`);
  if (cfg.title) props.push(`title=${jsxString(cfg.title)}`);
  if (cfg.showIcon === false) props.push('showIcon={false}');
  if (cfg.toast) props.push('toast', 'onDismiss={() => setShown(false)}');
  if (cfg.role) props.push(`role="${cfg.role}"`);
  const open = props.length ? `<Alert\n  ${props.join('\n  ')}\n>` : '<Alert>';
  return `${open}\n  ${jsxText(cfg.message)}\n</Alert>`;
}

/** A complete snippet: the import, and for a toast the state that removes it. */
export function toReact(cfg: AlertConfig): string {
  if (!cfg.toast) return `import { Alert } from '@sanketux/react';\n\n${toJsx(cfg)}`;
  const jsx = toJsx(cfg)
    .split('\n')
    .map((line) => `      ${line}`)
    .join('\n');
  return [
    "import { Alert } from '@sanketux/react';",
    "import { useState } from 'react';",
    '',
    'export function Sent() {',
    '  const [shown, setShown] = useState(true);',
    '  return (',
    '    shown && (',
    jsx,
    '    )',
    '  );',
    '}',
  ].join('\n');
}
