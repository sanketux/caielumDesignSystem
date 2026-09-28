// One description of a switch, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// switchCode.test.tsx checks the HTML against what the React component renders.

export type SwitchState = 'default' | 'hover' | 'focus' | 'disabled';

export interface SwitchConfig {
  id?: string;
  label: string;
  checked?: boolean;
  state?: SwitchState;
  hideLabel?: boolean;
  name?: string;
  value?: string;
}

export const STATES: SwitchState[] = ['default', 'hover', 'focus', 'disabled'];
export const STATE_NAMES: Record<SwitchState, string> = {
  default: 'Default',
  hover: 'Hover',
  focus: 'Focus',
  disabled: 'Disabled',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The markup. `pseudo` adds the docs-only classes that show hover and focus without a pointer. */
export function toHtml(cfg: SwitchConfig, options: { pseudo?: boolean } = {}): string {
  const pseudo = options.pseudo && (cfg.state === 'hover' || cfg.state === 'focus');
  const attrs = [
    'class="cai-switch__input' + (pseudo && cfg.state === 'focus' ? ' pseudo-focus' : '') + '"',
    'type="checkbox"',
    'role="switch"',
  ];
  if (cfg.id) attrs.push(`id="${escapeHtml(cfg.id)}"`);
  if (cfg.name) attrs.push(`name="${escapeHtml(cfg.name)}"`);
  if (cfg.value) attrs.push(`value="${escapeHtml(cfg.value)}"`);
  if (cfg.checked) attrs.push('checked=""');
  if (cfg.state === 'disabled') attrs.push('disabled=""');
  const labelClass = cfg.hideLabel
    ? 'cai-switch__label cai-switch__label--hidden'
    : 'cai-switch__label';
  const rootClass = 'cai-switch' + (pseudo && cfg.state === 'hover' ? ' pseudo-hover' : '');
  return [
    `<label class="${rootClass}">`,
    '  <span class="cai-switch__box">',
    `    <input ${attrs.join(' ')}>`,
    '    <span class="cai-switch__track" aria-hidden="true">',
    '      <span class="cai-switch__knob"></span>',
    '    </span>',
    '  </span>',
    `  <span class="${labelClass}">${escapeHtml(cfg.label)}</span>`,
    '</label>',
  ].join('\n');
}

/** The JSX element on its own. */
export function toJsx(cfg: SwitchConfig): string {
  const props = [`label=${jsxString(cfg.label)}`];
  if (cfg.hideLabel) props.push('hideLabel');
  if (cfg.name) props.push(`name="${cfg.name}"`);
  if (cfg.value) props.push(`value="${cfg.value}"`);
  if (cfg.checked) props.push('defaultChecked');
  if (cfg.state === 'disabled') props.push('disabled');
  const oneLine = `<Switch ${props.join(' ')} />`;
  return oneLine.length <= 72 ? oneLine : `<Switch\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: the import plus the element. */
export function toReact(cfg: SwitchConfig): string {
  return `import { Switch } from '@sanketux/react';\n\n${toJsx(cfg)}`;
}
