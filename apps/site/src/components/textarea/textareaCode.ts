// One description of a textarea, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// textareaCode.test.tsx checks the HTML against what the React component renders.
import {
  CONTENTS,
  isInteractionState,
  STATE_NAMES,
  STATES,
  type Content,
  type FieldState,
} from '../input-field/inputFieldCode';

// The textarea has the input field's states and contents, so it shares their names.
export { CONTENTS, isInteractionState, STATE_NAMES, STATES, type Content, type FieldState };

export interface TextareaConfig {
  id: string;
  label: string;
  state?: FieldState;
  content: Content;
  placeholder?: string;
  value?: string;
  required?: boolean;
  hideLabel?: boolean;
  helperText?: string | null;
  /** Shown in the error state, in place of the helper text. */
  error?: string;
  showMessage?: boolean;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = (s: string) => `"${escapeHtml(s)}"`;
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

const messageOf = (cfg: TextareaConfig) =>
  cfg.state === 'error' ? (cfg.error ?? 'Check this field.') : (cfg.helperText ?? null);

export function toHtml(cfg: TextareaConfig, options: { pseudo?: boolean } = {}): string {
  const message = messageOf(cfg);
  const showMessage = cfg.showMessage ?? true;
  const messageId = `${cfg.id}-message`;

  const labelClass = cfg.hideLabel
    ? 'cai-textarea__label cai-textarea__label--hidden'
    : 'cai-textarea__label';
  const required = cfg.required
    ? '<span class="cai-textarea__required" aria-hidden="true">*</span>'
    : '';
  const pseudo = options.pseudo && isInteractionState(cfg.state) ? ` pseudo-${cfg.state}` : '';

  const attrs = [`class="cai-textarea__field${pseudo}"`, `id=${attr(cfg.id)}`];
  if (cfg.placeholder) attrs.push(`placeholder=${attr(cfg.placeholder)}`);
  if (cfg.required) attrs.push('required');
  if (cfg.state === 'disabled') attrs.push('disabled');
  if (cfg.state === 'readonly') attrs.push('readonly');
  if (cfg.state === 'error') attrs.push('aria-invalid="true"');
  if (message) attrs.push(`aria-describedby="${messageId}"`);
  const value = cfg.content === 'filled' && cfg.value ? escapeHtml(cfg.value) : '';

  let html = '<div class="cai-textarea">\n';
  html += `  <label class="${labelClass}" for=${attr(cfg.id)}>${escapeHtml(cfg.label)}${required}</label>\n`;
  html += `  <textarea ${attrs.join(' ')}>${value}</textarea>\n`;
  if (showMessage || message)
    html += `  <p class="cai-textarea__message" id="${messageId}">${message ? escapeHtml(message) : ''}</p>\n`;
  html += '</div>';
  return html;
}

/** The JSX element on its own. */
export function toJsx(cfg: TextareaConfig): string {
  const props = [`label=${jsxString(cfg.label)}`];
  if (cfg.hideLabel) props.push('hideLabel');
  if (cfg.placeholder) props.push(`placeholder=${jsxString(cfg.placeholder)}`);
  if (cfg.content === 'filled' && cfg.value) props.push(`defaultValue=${jsxString(cfg.value)}`);
  if (cfg.required) props.push('required');
  if (cfg.helperText) props.push(`helperText=${jsxString(cfg.helperText)}`);
  if (cfg.state === 'error') props.push(`error=${jsxString(messageOf(cfg)!)}`);
  if (cfg.state === 'disabled') props.push('disabled');
  if (cfg.state === 'readonly') props.push('readOnly');
  if (cfg.showMessage === false) props.push('showMessage={false}');
  const oneLine = `<Textarea ${props.join(' ')} />`;
  return oneLine.length <= 72 ? oneLine : `<Textarea\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: the import plus the element. */
export function toReact(cfg: TextareaConfig): string {
  return `import { Textarea } from '@sanketux/react';\n\n${toJsx(cfg)}`;
}
