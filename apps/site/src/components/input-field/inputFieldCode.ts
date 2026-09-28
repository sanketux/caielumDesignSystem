// One description of an input field, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// inputFieldCode.test.tsx checks the HTML against what the React component renders.
import { ICONS, iconSvg, type IconKey } from '../button/icons';

export type FieldState = 'default' | 'hover' | 'focus' | 'error' | 'disabled' | 'readonly';
export type Content = 'empty' | 'filled';

export interface FieldConfig {
  id: string;
  label: string;
  state?: FieldState;
  content: Content;
  type?: string;
  placeholder?: string;
  value?: string;
  required?: boolean;
  hideLabel?: boolean;
  prefix?: string | null;
  leadingIcon?: IconKey | null;
  trailingIcon?: IconKey | null;
  helperText?: string | null;
  /** Shown in the error state, in place of the helper text. */
  error?: string;
  showMessage?: boolean;
}

export const STATES: FieldState[] = ['default', 'hover', 'focus', 'error', 'disabled', 'readonly'];
export const CONTENTS: Content[] = ['empty', 'filled'];
export const STATE_NAMES: Record<FieldState, string> = {
  default: 'Default',
  hover: 'Hover',
  focus: 'Focus',
  error: 'Error',
  disabled: 'Disabled',
  readonly: 'Read-only',
};

/** Hover and focus come from the browser, so they never appear in code. */
export const isInteractionState = (state?: FieldState) => state === 'hover' || state === 'focus';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = (s: string) => `"${escapeHtml(s)}"`;
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

const messageOf = (cfg: FieldConfig) =>
  cfg.state === 'error' ? (cfg.error ?? 'Check this field.') : (cfg.helperText ?? null);

export function toHtml(cfg: FieldConfig, options: { pseudo?: boolean } = {}): string {
  const message = messageOf(cfg);
  const showMessage = cfg.showMessage ?? true;
  const messageId = `${cfg.id}-message`;
  const prefixId = `${cfg.id}-prefix`;
  const describedBy = [cfg.prefix ? prefixId : null, message ? messageId : null].filter(Boolean);

  const labelClass = cfg.hideLabel
    ? 'cai-input-field__label cai-input-field__label--hidden'
    : 'cai-input-field__label';
  const required = cfg.required
    ? '<span class="cai-input-field__required" aria-hidden="true">*</span>'
    : '';
  const icon = (key: IconKey) =>
    `    <span class="cai-icon cai-icon--sm cai-input-field__icon" aria-hidden="true">${iconSvg(key)}</span>\n`;
  const pseudo = options.pseudo && isInteractionState(cfg.state) ? ` pseudo-${cfg.state}` : '';

  const inputAttrs = [
    `class="cai-input-field__input"`,
    `id=${attr(cfg.id)}`,
    `type=${attr(cfg.type ?? 'text')}`,
  ];
  if (cfg.placeholder) inputAttrs.push(`placeholder=${attr(cfg.placeholder)}`);
  if (cfg.content === 'filled' && cfg.value) inputAttrs.push(`value=${attr(cfg.value)}`);
  if (cfg.required) inputAttrs.push('required');
  if (cfg.state === 'disabled') inputAttrs.push('disabled');
  if (cfg.state === 'readonly') inputAttrs.push('readonly');
  if (cfg.state === 'error') inputAttrs.push('aria-invalid="true"');
  if (describedBy.length) inputAttrs.push(`aria-describedby="${describedBy.join(' ')}"`);

  let html = '<div class="cai-input-field">\n';
  html += `  <label class="${labelClass}" for=${attr(cfg.id)}>${escapeHtml(cfg.label)}${required}</label>\n`;
  html += `  <div class="cai-input-field__control${pseudo}">\n`;
  if (cfg.prefix)
    html += `    <span class="cai-input-field__prefix" id="${prefixId}">${escapeHtml(cfg.prefix)}</span>\n`;
  if (cfg.leadingIcon) html += icon(cfg.leadingIcon);
  html += `    <input ${inputAttrs.join(' ')}>\n`;
  if (cfg.trailingIcon) html += icon(cfg.trailingIcon);
  html += '  </div>\n';
  if (showMessage || message)
    html += `  <p class="cai-input-field__message" id="${messageId}">${message ? escapeHtml(message) : ''}</p>\n`;
  html += '</div>';
  return html;
}

/** The JSX element on its own. */
export function toJsx(cfg: FieldConfig): string {
  const props = [`label=${jsxString(cfg.label)}`];
  if (cfg.hideLabel) props.push('hideLabel');
  if (cfg.type && cfg.type !== 'text') props.push(`type="${cfg.type}"`);
  if (cfg.placeholder) props.push(`placeholder=${jsxString(cfg.placeholder)}`);
  if (cfg.content === 'filled' && cfg.value) props.push(`defaultValue=${jsxString(cfg.value)}`);
  if (cfg.required) props.push('required');
  if (cfg.prefix) props.push(`prefix=${jsxString(cfg.prefix)}`);
  if (cfg.leadingIcon) props.push(`leadingIcon={<${ICONS[cfg.leadingIcon].component} />}`);
  if (cfg.trailingIcon) props.push(`trailingIcon={<${ICONS[cfg.trailingIcon].component} />}`);
  if (cfg.helperText) props.push(`helperText=${jsxString(cfg.helperText)}`);
  if (cfg.state === 'error') props.push(`error=${jsxString(messageOf(cfg)!)}`);
  if (cfg.state === 'disabled') props.push('disabled');
  if (cfg.state === 'readonly') props.push('readOnly');
  if (cfg.showMessage === false) props.push('showMessage={false}');
  const oneLine = `<InputField ${props.join(' ')} />`;
  return oneLine.length <= 72 ? oneLine : `<InputField\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: imports plus the element. */
export function toReact(cfg: FieldConfig): string {
  const icons = [cfg.leadingIcon, cfg.trailingIcon]
    .filter((k): k is IconKey => Boolean(k))
    .map((k) => ICONS[k].component);
  let out = `import { InputField } from '@sanketux/react';\n`;
  if (icons.length)
    out += `import { ${[...new Set(icons)].join(', ')} } from '@phosphor-icons/react';\n`;
  return `${out}\n${toJsx(cfg)}`;
}
