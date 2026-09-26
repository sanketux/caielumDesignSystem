// One description of a button, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// buttonCode.test.tsx checks the HTML against what the React component renders.
import { ICONS, iconSvg, type IconKey } from './icons';

export type Intent = 'primary' | 'secondary' | 'tertiary' | 'destructive';
export type Size = 'xs' | 'sm' | 'md' | 'lg';
export type State = 'default' | 'hover' | 'pressed' | 'focus' | 'loading' | 'disabled';

export interface ButtonConfig {
  intent: Intent;
  size: Size;
  content: 'label' | 'icon';
  label: string;
  state?: State;
  iconLeft?: IconKey | null;
  iconRight?: IconKey | null;
  /** The icon of an icon-only button. */
  icon?: IconKey;
  type?: 'button' | 'submit';
}

export const INTENTS: Intent[] = ['primary', 'secondary', 'tertiary', 'destructive'];
export const SIZES: Size[] = ['xs', 'sm', 'md', 'lg'];
export const STATES: State[] = ['default', 'hover', 'pressed', 'focus', 'loading', 'disabled'];

/** Hover, pressed and focus come from the browser, so they never appear in code. */
export const isInteractionState = (state?: State) =>
  state === 'hover' || state === 'pressed' || state === 'focus';

/** Class that shows an interaction state without the pointer or keyboard (docs only). */
export const pseudoClass = (state?: State) =>
  isInteractionState(state) ? `pseudo-${state}` : undefined;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const escapeJsx = (s: string) => s.replace(/[{}<>]/g, (c) => `{'${c}'}`);

export function toHtml(cfg: ButtonConfig, options: { pseudo?: boolean } = {}): string {
  const iconOnly = cfg.content === 'icon';
  const classes = ['cai-button', `cai-button--${cfg.intent}`, `cai-button--${cfg.size}`];
  if (iconOnly) classes.push('cai-button--icon-only');
  const pseudo = options.pseudo ? pseudoClass(cfg.state) : undefined;
  if (pseudo) classes.push(pseudo);

  const attrs = [`class="${classes.join(' ')}"`, `type="${cfg.type ?? 'button'}"`];
  if (iconOnly) attrs.push(`aria-label="${escapeHtml(cfg.label)}"`);
  if (cfg.state === 'loading') attrs.push('aria-busy="true"', 'aria-disabled="true"');
  if (cfg.state === 'disabled') attrs.push('disabled');

  const icon = (key: IconKey) =>
    `<span class="cai-button__icon" aria-hidden="true">${iconSvg(key)}</span>`;
  const children: string[] = [];
  if (cfg.state === 'loading')
    children.push('<span class="cai-button__spinner" aria-hidden="true"></span>');
  else if (iconOnly) children.push(icon(cfg.icon ?? 'arrow'));
  else if (cfg.iconLeft) children.push(icon(cfg.iconLeft));
  if (!iconOnly) children.push(`<span class="cai-button__label">${escapeHtml(cfg.label)}</span>`);
  if (!iconOnly && cfg.iconRight) children.push(icon(cfg.iconRight));

  const open =
    attrs.join(' ').length > 60
      ? `<button\n${attrs.map((a) => `  ${a}`).join('\n')}\n>`
      : `<button ${attrs.join(' ')}>`;
  return `${open}\n${children.map((c) => `  ${c}`).join('\n')}\n</button>`;
}

export function toJsx(cfg: ButtonConfig): string {
  const iconOnly = cfg.content === 'icon';
  const props: string[] = [];
  if (iconOnly) {
    props.push(
      `icon={<${ICONS[cfg.icon ?? 'arrow'].component} />}`,
      `aria-label="${escapeHtml(cfg.label)}"`,
    );
  }
  if (cfg.intent !== 'primary') props.push(`intent="${cfg.intent}"`);
  if (cfg.size !== 'md') props.push(`size="${cfg.size}"`);
  if (cfg.type && cfg.type !== 'button') props.push(`type="${cfg.type}"`);
  if (!iconOnly && cfg.iconLeft) props.push(`iconLeft={<${ICONS[cfg.iconLeft].component} />}`);
  if (!iconOnly && cfg.iconRight) props.push(`iconRight={<${ICONS[cfg.iconRight].component} />}`);
  if (cfg.state === 'loading') props.push('loading');
  if (cfg.state === 'disabled') props.push('disabled');

  const tag = iconOnly ? 'IconButton' : 'Button';
  const inline = `<${tag}${props.length ? ` ${props.join(' ')}` : ''}`;
  const open = inline.length > 72 ? `<${tag}\n${props.map((p) => `  ${p}`).join('\n')}\n` : inline;
  if (iconOnly) return `${open}${open.endsWith('\n') ? '/>' : ' />'}`;
  return `${open}>\n  ${escapeJsx(cfg.label)}\n</${tag}>`;
}

/** A complete snippet: imports plus the element. */
export function toReact(cfg: ButtonConfig): string {
  const iconOnly = cfg.content === 'icon';
  const icons = iconOnly
    ? [ICONS[cfg.icon ?? 'arrow'].component]
    : [cfg.iconLeft, cfg.iconRight].filter(Boolean).map((k) => ICONS[k as IconKey].component);
  let out = `import { ${iconOnly ? 'IconButton' : 'Button'} } from '@caielum/react';\n`;
  if (icons.length) out += `import { ${icons.join(', ')} } from './icons'; // your SVG icons\n`;
  return `${out}\n${toJsx(cfg)}`;
}

export const LOADING_SCRIPT = `// Loading state for plain HTML: keeps focus and blocks repeat clicks.
function setLoading(button, loading) {
  for (const name of ['aria-busy', 'aria-disabled']) {
    if (loading) button.setAttribute(name, 'true');
    else button.removeAttribute(name);
  }
  const spinner = button.querySelector('.cai-button__spinner');
  if (loading && !spinner) {
    button.insertAdjacentHTML(
      'afterbegin',
      '<span class="cai-button__spinner" aria-hidden="true"></span>',
    );
  } else if (!loading && spinner) {
    spinner.remove();
  }
}

document.addEventListener(
  'click',
  (event) => {
    if (event.target.closest('.cai-button[aria-disabled="true"]')) event.preventDefault();
  },
  true,
);`;

export const NO_SCRIPT = `// No script needed.
// The stylesheet handles hover, pressed, focus and disabled.
// Choose the Loading state to see the script it needs in plain HTML.`;
