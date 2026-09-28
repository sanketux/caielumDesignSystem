// One description of a segmented control, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// segmentedCode.test.tsx checks the HTML against what the React component renders.

export interface SegmentOption {
  value: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
  /** Docs only: a state to draw on this segment. */
  state?: 'hover' | 'focus';
}

export interface SegmentedConfig {
  label: string;
  name: string;
  options: SegmentOption[];
  value?: string | null;
  disabled?: boolean;
  required?: boolean;
}

export const TIERS: SegmentOption[] = [
  { value: 'standard', label: 'Standard', sublabel: '₹22,400' },
  { value: 'deluxe', label: 'Deluxe', sublabel: '₹28,600' },
  { value: 'premium', label: 'Premium', sublabel: '₹36,900' },
  { value: 'luxury', label: 'Luxury', sublabel: '₹52,200' },
];

export const DATES: SegmentOption[] = [
  { value: 'flexible', label: 'Flexible' },
  { value: 'fixed', label: 'Fixed dates' },
];

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsString = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The markup. `pseudo` adds the docs-only classes that show hover and focus without a pointer. */
export function toHtml(cfg: SegmentedConfig, options: { pseudo?: boolean } = {}): string {
  const segments = cfg.options.map((o, i) => {
    const segmentClass =
      'cai-segmented__segment' + (options.pseudo && o.state === 'hover' ? ' pseudo-hover' : '');
    const inputClass =
      'cai-segmented__input' + (options.pseudo && o.state === 'focus' ? ' pseudo-focus' : '');
    const attrs = [
      `class="${inputClass}"`,
      'type="radio"',
      `name="${escapeHtml(cfg.name)}"`,
      `value="${escapeHtml(o.value)}"`,
    ];
    if (cfg.value === o.value) attrs.push('checked=""');
    if (cfg.disabled || o.disabled) attrs.push('disabled=""');
    if (cfg.required && i === 0) attrs.push('required=""');
    return [
      `    <label class="${segmentClass}">`,
      `      <input ${attrs.join(' ')}>`,
      `      <span class="cai-segmented__label">${escapeHtml(o.label)}</span>`,
      ...(o.sublabel
        ? [`      <span class="cai-segmented__sublabel">${escapeHtml(o.sublabel)}</span>`]
        : []),
      '    </label>',
    ].join('\n');
  });
  return [
    `<div class="cai-segmented" role="radiogroup" aria-label="${escapeHtml(cfg.label)}">`,
    '  <div class="cai-segmented__track">',
    ...segments,
    '  </div>',
    '</div>',
  ].join('\n');
}

/** The options array, as React code. */
export function optionsSource(options: SegmentOption[]): string {
  const rows = options.map((o) => {
    const parts = [`value: ${jsString(o.value)}`, `label: ${jsString(o.label)}`];
    if (o.sublabel) parts.push(`sublabel: ${jsString(o.sublabel)}`);
    if (o.disabled) parts.push('disabled: true');
    return `  { ${parts.join(', ')} },`;
  });
  return `const options = [\n${rows.join('\n')}\n];`;
}

/** The SegmentedControl element on its own. */
export function toJsx(cfg: SegmentedConfig): string {
  const props = [`label=${jsxString(cfg.label)}`, `name="${cfg.name}"`, 'options={options}'];
  if (cfg.value) props.push(`defaultValue="${cfg.value}"`);
  if (cfg.disabled) props.push('disabled');
  if (cfg.required) props.push('required');
  props.push('onChange={setTier}');
  return `<SegmentedControl\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: the import, the options and the element. */
export function toReact(cfg: SegmentedConfig): string {
  return `import { SegmentedControl } from '@sanketux/react';\n\n${optionsSource(cfg.options)}\n\n${toJsx(cfg)}`;
}
