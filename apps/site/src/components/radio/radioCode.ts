// One description of a radio, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// radioCode.test.tsx checks the HTML against what the React component renders.

export type RadioState = 'default' | 'hover' | 'focus' | 'disabled';

export interface RadioConfig {
  id?: string;
  label: string;
  checked?: boolean;
  state?: RadioState;
  hideLabel?: boolean;
  name?: string;
  value?: string;
}

export const STATES: RadioState[] = ['default', 'hover', 'focus', 'disabled'];
export const STATE_NAMES: Record<RadioState, string> = {
  default: 'Default',
  hover: 'Hover',
  focus: 'Focus',
  disabled: 'Disabled',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The markup. `pseudo` adds the docs-only classes that show hover and focus without a pointer. */
export function toHtml(cfg: RadioConfig, options: { pseudo?: boolean } = {}): string {
  const pseudo = options.pseudo && (cfg.state === 'hover' || cfg.state === 'focus');
  const attrs = [
    'class="cai-radio__input' + (pseudo && cfg.state === 'focus' ? ' pseudo-focus' : '') + '"',
    'type="radio"',
  ];
  if (cfg.id) attrs.push(`id="${escapeHtml(cfg.id)}"`);
  if (cfg.name) attrs.push(`name="${escapeHtml(cfg.name)}"`);
  if (cfg.value) attrs.push(`value="${escapeHtml(cfg.value)}"`);
  if (cfg.checked) attrs.push('checked=""');
  if (cfg.state === 'disabled') attrs.push('disabled=""');
  const labelClass = cfg.hideLabel
    ? 'cai-radio__label cai-radio__label--hidden'
    : 'cai-radio__label';
  const rootClass = 'cai-radio' + (pseudo && cfg.state === 'hover' ? ' pseudo-hover' : '');
  return [
    `<label class="${rootClass}">`,
    '  <span class="cai-radio__box">',
    `    <input ${attrs.join(' ')}>`,
    '    <span class="cai-radio__control" aria-hidden="true"></span>',
    '  </span>',
    `  <span class="${labelClass}">${escapeHtml(cfg.label)}</span>`,
    '</label>',
  ].join('\n');
}

/** The JSX element on its own. */
export function toJsx(cfg: RadioConfig): string {
  const props = [`label=${jsxString(cfg.label)}`];
  if (cfg.hideLabel) props.push('hideLabel');
  if (cfg.name) props.push(`name="${cfg.name}"`);
  if (cfg.value) props.push(`value="${cfg.value}"`);
  if (cfg.checked) props.push('defaultChecked');
  if (cfg.state === 'disabled') props.push('disabled');
  const oneLine = `<Radio ${props.join(' ')} />`;
  return oneLine.length <= 72 ? oneLine : `<Radio\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: the import plus the element. */
export function toReact(cfg: RadioConfig): string {
  return `import { Radio } from '@sanketux/react';\n\n${toJsx(cfg)}`;
}
