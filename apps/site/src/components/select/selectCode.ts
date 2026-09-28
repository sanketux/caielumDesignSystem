// One description of a select, turned into React code, into the field markup the React
// component renders, and into the native select that HTML and PHP pages use.
// selectCode.test.tsx checks the field markup against what React renders.
import { ICONS, type IconKey } from '../button/icons';
import { optionSource, type ListConfig } from '../listbox/listboxCode';

export type SelectState = 'default' | 'hover' | 'focus' | 'open' | 'error' | 'disabled';
export type LabelPosition = 'above' | 'inset';

export interface SelectConfig {
  id: string;
  label: string;
  labelPosition?: LabelPosition;
  options: ListConfig['options'];
  value?: string | null;
  placeholder?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  /** Docs only: a state to draw. Hover, focus and open need `pseudo`. */
  state?: SelectState;
}

export const STATES: SelectState[] = ['default', 'hover', 'focus', 'open', 'error', 'disabled'];
export const STATE_NAMES: Record<SelectState, string> = {
  default: 'Default',
  hover: 'Hover',
  focus: 'Focus',
  open: 'Open',
  error: 'Error',
  disabled: 'Disabled',
};
export const POSITIONS: LabelPosition[] = ['above', 'inset'];
export const POSITION_NAMES: Record<LabelPosition, string> = { above: 'Above', inset: 'Inset' };

/** Phosphor caret-down and caret-up, as the component's glyphs draw them. */
const CARET_DOWN =
  'M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z';
const CARET_UP =
  'M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

const caret = (open: boolean) =>
  `<span class="cai-icon cai-icon--sm cai-select__caret" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="${open ? CARET_UP : CARET_DOWN}"></path></svg></span>`;

/** The message the Error state shows when the config gives none. */
export const DEFAULT_ERROR = 'Choose an option to continue';

/** What the config means for the field, whichever way it is drawn. */
function resolve(cfg: SelectConfig) {
  const state = cfg.state ?? 'default';
  const invalid = !!cfg.error || state === 'error';
  const message = invalid ? (cfg.error ?? DEFAULT_ERROR) : cfg.helperText;
  return {
    state,
    inset: cfg.labelPosition === 'inset',
    disabled: !!cfg.disabled || state === 'disabled',
    invalid,
    message,
    chosen: cfg.options.find((o) => o.value === cfg.value) ?? null,
  };
}

function wrapperClass(inset: boolean) {
  return inset ? 'cai-input-field cai-select cai-select--inset' : 'cai-input-field cai-select';
}

function labelMarkup(cfg: SelectConfig, inset: boolean, withId: boolean): string {
  const id = withId ? ` id="${cfg.id}-label"` : '';
  if (inset) {
    return `<label class="cai-select__inset-label" for="${cfg.id}"${id}>${escapeHtml(cfg.label)}</label>`;
  }
  const required = cfg.required
    ? '<span class="cai-input-field__required" aria-hidden="true">*</span>'
    : '';
  return `<label class="cai-input-field__label" for="${cfg.id}"${id}>${escapeHtml(cfg.label)}${required}</label>`;
}

function messageMarkup(cfg: SelectConfig, message: string | undefined): string {
  return `<p class="cai-input-field__message" id="${cfg.id}-message">${message ? escapeHtml(message) : ''}</p>`;
}

/**
 * The field as the React component draws it, closed. With `pseudo`, the docs-only classes draw
 * hover and focus, and the open state gets its caret and border.
 */
export function fieldHtml(cfg: SelectConfig, options: { pseudo?: boolean } = {}): string {
  const r = resolve(cfg);
  const open = !!options.pseudo && r.state === 'open';
  const fieldClass = [
    'cai-select__field',
    options.pseudo && r.state === 'hover' && 'pseudo-hover',
    options.pseudo && r.state === 'focus' && 'pseudo-focus',
  ]
    .filter(Boolean)
    .join(' ');
  const attrs = [
    'type="button"',
    `id="${cfg.id}"`,
    `class="${fieldClass}"`,
    'role="combobox"',
    'aria-haspopup="dialog"',
    `aria-expanded="${open}"`,
    `aria-controls="${cfg.id}-listbox"`,
    `aria-labelledby="${cfg.id}-label"`,
  ];
  if (r.message) attrs.push(`aria-describedby="${cfg.id}-message"`);
  if (r.invalid) attrs.push('aria-invalid="true"');
  if (cfg.required) attrs.push('aria-required="true"');
  if (r.disabled) attrs.push('disabled=""');
  const value = r.chosen
    ? `<span class="cai-select__value">${escapeHtml(r.chosen.label)}</span>`
    : `<span class="cai-select__value cai-select__value--placeholder">${escapeHtml(cfg.placeholder ?? 'Select')}</span>`;
  return [
    `<div class="${wrapperClass(r.inset)}">`,
    ...(r.inset ? [] : [`  ${labelMarkup(cfg, false, true)}`]),
    '  <div class="cai-select__control">',
    ...(r.inset ? [`    ${labelMarkup(cfg, true, true)}`] : []),
    `    <button ${attrs.join(' ')}>`,
    `      ${value}`,
    '    </button>',
    `    ${caret(open)}`,
    ...(cfg.name !== undefined
      ? [`    <input type="hidden" name="${cfg.name}" value="${escapeHtml(cfg.value ?? '')}">`]
      : []),
    '  </div>',
    `  ${messageMarkup(cfg, r.message)}`,
    '</div>',
  ].join('\n');
}

/**
 * The native select for HTML and PHP pages. It looks like the React field when closed; its list
 * is the browser's or phone's own, which shows each option's label only.
 */
export function toHtml(cfg: SelectConfig): string {
  const r = resolve(cfg);
  const attrs = [`class="cai-select__field"`, `id="${cfg.id}"`];
  if (cfg.name) attrs.push(`name="${cfg.name}"`);
  if (cfg.required) attrs.push('required');
  if (r.disabled) attrs.push('disabled');
  if (r.invalid) attrs.push('aria-invalid="true"');
  if (r.message) attrs.push(`aria-describedby="${cfg.id}-message"`);
  const placeholder = `<option value="" disabled${r.chosen ? '' : ' selected'}>${escapeHtml(cfg.placeholder ?? 'Select')}</option>`;
  const options = cfg.options.map((o) => {
    const flags = `${o.value === r.chosen?.value ? ' selected' : ''}${o.disabled ? ' disabled' : ''}`;
    return `<option value="${escapeHtml(o.value)}"${flags}>${escapeHtml(o.label)}</option>`;
  });
  return [
    `<div class="${wrapperClass(r.inset)}">`,
    ...(r.inset ? [] : [`  ${labelMarkup(cfg, false, false)}`]),
    '  <div class="cai-select__control">',
    ...(r.inset ? [`    ${labelMarkup(cfg, true, false)}`] : []),
    `    <select ${attrs.join(' ')}>`,
    `      ${placeholder}`,
    ...options.map((o) => `      ${o}`),
    '    </select>',
    `    ${caret(false)}`,
    '  </div>',
    `  ${messageMarkup(cfg, r.message)}`,
    '</div>',
  ].join('\n');
}

/** A complete React snippet: imports, the options and the element. */
export function toReact(cfg: SelectConfig): string {
  const r = resolve(cfg);
  const icons = [...new Set(cfg.options.map((o) => o.icon).filter((k): k is IconKey => !!k))];
  const props = [`label=${jsxString(cfg.label)}`];
  if (r.inset) props.push('labelPosition="inset"');
  props.push('options={options}');
  if (cfg.value) props.push(`defaultValue="${cfg.value}"`);
  if (cfg.placeholder && cfg.placeholder !== 'Select') {
    props.push(`placeholder=${jsxString(cfg.placeholder)}`);
  }
  if (cfg.helperText) props.push(`helperText=${jsxString(cfg.helperText)}`);
  if (r.invalid) props.push(`error=${jsxString(r.message ?? DEFAULT_ERROR)}`);
  if (cfg.required) props.push('required');
  if (r.disabled) props.push('disabled');
  if (cfg.name) props.push(`name="${cfg.name}"`);
  props.push('onChange={setValue}');
  let out = `import { Select } from '@sanketux/react';\n`;
  if (icons.length) {
    out += `import { ${icons.map((k) => ICONS[k].component).join(', ')} } from '@phosphor-icons/react';\n`;
  }
  const list = cfg.options.map(optionSource).join('\n');
  return `${out}\nconst options = [\n${list}\n];\n\n<Select\n  ${props.join('\n  ')}\n/>`;
}
