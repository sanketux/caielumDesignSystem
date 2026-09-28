// One description of a checkbox, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// checkboxCode.test.tsx checks the HTML against what the React component renders.

export type CheckboxState = 'default' | 'hover' | 'focus' | 'disabled';

export interface CheckboxConfig {
  id?: string;
  label: string;
  checked?: boolean;
  state?: CheckboxState;
  hideLabel?: boolean;
  name?: string;
  value?: string;
}

export const STATES: CheckboxState[] = ['default', 'hover', 'focus', 'disabled'];
export const STATE_NAMES: Record<CheckboxState, string> = {
  default: 'Default',
  hover: 'Hover',
  focus: 'Focus',
  disabled: 'Disabled',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The markup. `pseudo` adds the docs-only classes that show hover and focus without a pointer. */
export function toHtml(cfg: CheckboxConfig, options: { pseudo?: boolean } = {}): string {
  const pseudo = options.pseudo && (cfg.state === 'hover' || cfg.state === 'focus');
  const attrs = [
    'class="cai-checkbox__input' + (pseudo && cfg.state === 'focus' ? ' pseudo-focus' : '') + '"',
    'type="checkbox"',
  ];
  if (cfg.id) attrs.push(`id="${escapeHtml(cfg.id)}"`);
  if (cfg.name) attrs.push(`name="${escapeHtml(cfg.name)}"`);
  if (cfg.value) attrs.push(`value="${escapeHtml(cfg.value)}"`);
  if (cfg.checked) attrs.push('checked=""');
  if (cfg.state === 'disabled') attrs.push('disabled=""');
  const labelClass = cfg.hideLabel
    ? 'cai-checkbox__label cai-checkbox__label--hidden'
    : 'cai-checkbox__label';
  const rootClass = 'cai-checkbox' + (pseudo && cfg.state === 'hover' ? ' pseudo-hover' : '');
  return [
    `<label class="${rootClass}">`,
    '  <span class="cai-checkbox__box">',
    `    <input ${attrs.join(' ')}>`,
    '    <span class="cai-checkbox__control" aria-hidden="true">',
    '      <svg class="cai-checkbox__mark" viewBox="0 0 20 20"><path d="M6 10l3 3 5-6"></path></svg>',
    '    </span>',
    '  </span>',
    `  <span class="${labelClass}">${escapeHtml(cfg.label)}</span>`,
    '</label>',
  ].join('\n');
}

/** The JSX element on its own. */
export function toJsx(cfg: CheckboxConfig): string {
  const props = [`label=${jsxString(cfg.label)}`];
  if (cfg.hideLabel) props.push('hideLabel');
  if (cfg.name) props.push(`name="${cfg.name}"`);
  if (cfg.value) props.push(`value="${cfg.value}"`);
  if (cfg.checked) props.push('defaultChecked');
  if (cfg.state === 'disabled') props.push('disabled');
  const oneLine = `<Checkbox ${props.join(' ')} />`;
  return oneLine.length <= 72 ? oneLine : `<Checkbox\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: the import plus the element. */
export function toReact(cfg: CheckboxConfig): string {
  return `import { Checkbox } from '@sanketux/react';\n\n${toJsx(cfg)}`;
}
