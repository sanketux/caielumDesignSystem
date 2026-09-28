// One description of a combobox, turned into React code and into the HTML pages use: a native
// <input list> with a <datalist>, or a group of Checkboxes for several choices. The pictures of
// the open list and the phone sheet are React's own markup, drawn on the server.
import { InputField, Listbox, type ListboxOption } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { toPreview } from '../bottom-sheet/bottomSheetCode';
import { inPhone } from '../bottom-sheet/sheetExamples';
import { ICONS, Icon, iconSvg, type IconKey } from '../button/icons';
import { toHtml as checkboxHtml } from '../checkbox/checkboxCode';
import { DESTINATIONS } from '../listbox/listboxCode';

export type ComboboxState = 'default' | 'error' | 'disabled';

export interface ComboboxConfig {
  id: string;
  label: string;
  multiple?: boolean;
  placeholder?: string;
  /** One choice only: typed text that matches no option can be the value. */
  allowCustomValue?: boolean;
  leadingIcon?: IconKey | null;
  helperText?: string;
  error?: string;
  required?: boolean;
  state?: ComboboxState;
  /** What is typed or chosen, as the field shows it. */
  text?: string;
  /** Several choices: their values. */
  chosen?: string[];
  name?: string;
}

export const STATES: ComboboxState[] = ['default', 'error', 'disabled'];
export const STATE_NAMES: Record<ComboboxState, string> = {
  default: 'Default',
  error: 'Error',
  disabled: 'Disabled',
};

/** Figma's destination search, with a few more places so filtering has something to do. */
export const PLACES: ListboxOption[] = [
  ...DESTINATIONS.map((o) => ({ value: o.value, label: o.label, meta: o.meta })),
  { value: 'goa', label: 'Goa', meta: '7 packages' },
  { value: 'ladakh', label: 'Ladakh', meta: '5 packages' },
  { value: 'rajasthan', label: 'Rajasthan', meta: '11 packages' },
  { value: 'sikkim', label: 'Sikkim', meta: '3 packages' },
];

export const DEFAULT_ERROR = 'Choose a destination from the list';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);
const labelOf = (v: string) => PLACES.find((o) => o.value === v)?.label ?? v;

/** Phosphor caret-down, as the component's glyph draws it. */
const CARET =
  'M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z';
/** Phosphor x, as the component's glyph draws it. */
const X_PATH =
  'M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z';
const caret = `<span class="cai-icon cai-icon--sm cai-combobox__caret" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="${CARET}"></path></svg></span>`;

function resolve(cfg: ComboboxConfig) {
  const invalid = cfg.state === 'error' || !!cfg.error;
  const message = invalid ? (cfg.error ?? DEFAULT_ERROR) : cfg.helperText;
  return { invalid, message, disabled: cfg.state === 'disabled' };
}

/** The markup HTML and PHP pages use: a text field with the browser's own suggestions. */
export function toHtml(cfg: ComboboxConfig): string {
  if (cfg.multiple) return choicesHtml(cfg);
  const r = resolve(cfg);
  const messageId = `${cfg.id}-message`;
  const attrs = [
    'class="cai-input-field__input"',
    `id="${cfg.id}"`,
    'type="text"',
    `name="${cfg.name ?? cfg.id}"`,
    `list="${cfg.id}-options"`,
    'autocomplete="off"',
  ];
  if (cfg.placeholder) attrs.push(`placeholder="${escapeHtml(cfg.placeholder)}"`);
  if (cfg.text) attrs.push(`value="${escapeHtml(cfg.text)}"`);
  if (cfg.required) attrs.push('required');
  if (r.disabled) attrs.push('disabled');
  if (r.invalid) attrs.push('aria-invalid="true"');
  if (r.message) attrs.push(`aria-describedby="${messageId}"`);
  const required = cfg.required
    ? '<span class="cai-input-field__required" aria-hidden="true">*</span>'
    : '';
  const icon = cfg.leadingIcon
    ? [
        `    <span class="cai-icon cai-icon--sm cai-input-field__icon" aria-hidden="true">${iconSvg(cfg.leadingIcon)}</span>`,
      ]
    : [];
  return [
    '<div class="cai-input-field cai-combobox">',
    `  <label class="cai-input-field__label" for="${cfg.id}">${escapeHtml(cfg.label)}${required}</label>`,
    '  <div class="cai-input-field__control cai-combobox__control">',
    ...icon,
    `    <input ${attrs.join(' ')}>`,
    `    ${caret}`,
    '  </div>',
    `  <datalist id="${cfg.id}-options">`,
    ...PLACES.map((o) => `    <option value="${escapeHtml(o.label)}"></option>`),
    '  </datalist>',
    `  <p class="cai-input-field__message" id="${messageId}">${r.message ? escapeHtml(r.message) : ''}</p>`,
    '</div>',
  ].join('\n');
}

/** Several choices on an HTML page: a <datalist> offers one, so a group of Checkboxes. */
function choicesHtml(cfg: ComboboxConfig): string {
  const r = resolve(cfg);
  const boxes = PLACES.map((o) =>
    checkboxHtml({
      id: `${cfg.id}-${o.value}`,
      name: cfg.name ?? cfg.id,
      value: o.value,
      label: o.label,
      checked: cfg.chosen?.includes(o.value),
      state: r.disabled ? 'disabled' : 'default',
    }).replace(/^/gm, '  '),
  );
  return [
    '<fieldset class="cai-combobox-choices">',
    `  <legend class="cai-input-field__label">${escapeHtml(cfg.label)}</legend>`,
    ...boxes,
    '</fieldset>',
  ].join('\n');
}

/** The JSX element on its own. */
export function toJsx(cfg: ComboboxConfig): string {
  const r = resolve(cfg);
  const props = [`label=${jsxString(cfg.label)}`, 'options={destinations}'];
  if (cfg.multiple) props.push('multiple');
  if (cfg.placeholder) props.push(`placeholder=${jsxString(cfg.placeholder)}`);
  if (cfg.allowCustomValue && !cfg.multiple) props.push('allowCustomValue');
  if (cfg.leadingIcon) props.push(`leadingIcon={<${ICONS[cfg.leadingIcon].component} />}`);
  if (cfg.helperText && !r.invalid) props.push(`helperText=${jsxString(cfg.helperText)}`);
  if (r.invalid) props.push(`error=${jsxString(r.message!)}`);
  if (cfg.required) props.push('required');
  if (r.disabled) props.push('disabled');
  if (cfg.name) props.push(`name="${cfg.name}"`);
  props.push(cfg.multiple ? 'value={chosen}' : 'value={destination}');
  props.push(cfg.multiple ? 'onChange={setChosen}' : 'onChange={setDestination}');
  return `<Combobox\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: the imports, the options, the state and the element. */
export function toReact(cfg: ComboboxConfig): string {
  const icon = cfg.leadingIcon ? ICONS[cfg.leadingIcon].component : null;
  const list = PLACES.slice(0, 4)
    .map((o) => `  { value: '${o.value}', label: '${o.label}', meta: '${o.meta}' },`)
    .join('\n');
  const state = cfg.multiple
    ? 'const [chosen, setChosen] = useState<string[]>([]);'
    : 'const [destination, setDestination] = useState<string | null>(null);';
  return [
    `import { Combobox } from '@sanketux/react';`,
    ...(icon ? [`import { ${icon} } from '@phosphor-icons/react';`] : []),
    `import { useState } from 'react';`,
    '',
    'const destinations = [',
    list,
    '  // …',
    '];',
    '',
    state,
    '',
    toJsx(cfg),
  ].join('\n');
}

/** A picture of the list open under the field, as React draws it from tablet width. */
export function openHtml(cfg: ComboboxConfig & { active?: string }): string {
  const query = cfg.text ?? '';
  const shown = PLACES.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
  const field = toHtml({ ...cfg, multiple: false })
    .replace(/\s*<datalist[\s\S]*?<\/datalist>/, '')
    .replace(
      'class="cai-input-field__control cai-combobox__control"',
      'class="cai-input-field__control cai-combobox__control pseudo-focus"',
    );
  const list = renderToStaticMarkup(
    <Listbox
      listId={`${cfg.id}-listbox`}
      aria-labelledby={`${cfg.id}-label`}
      options={shown}
      focusable={false}
      activeValue={cfg.active ?? shown[0]?.value ?? null}
      {...(cfg.multiple
        ? { mode: 'multi' as const, defaultValue: cfg.chosen ?? [] }
        : { mode: 'single' as const, defaultValue: null })}
    />,
  );
  return `<div class="cb-open">${field}${list}</div>`;
}

/** A picture of the phone's sheet: the search field at the top, the list under it. */
export function sheetHtml(cfg: ComboboxConfig & { query?: string }): string {
  const query = cfg.query ?? '';
  const shown = PLACES.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
  const content = renderToStaticMarkup(
    <>
      <div className="cai-combobox__search">
        <InputField
          id={`${cfg.id}-search`}
          label="Search"
          hideLabel
          showMessage={false}
          leadingIcon={<Icon name="search" />}
          type="text"
          placeholder={cfg.placeholder}
          defaultValue={query}
        />
      </div>
      <Listbox
        listId={`${cfg.id}-listbox`}
        label={cfg.label}
        options={shown}
        focusable={false}
        activeValue={null}
        {...(cfg.multiple
          ? { mode: 'multi' as const, defaultValue: cfg.chosen ?? [] }
          : { mode: 'single' as const, defaultValue: null })}
      />
    </>,
  );
  const sheet = toPreview(
    {
      id: `${cfg.id}-sheet`,
      size: 'tall',
      title: cfg.label,
      footer: cfg.multiple ? 'Done' : undefined,
    },
    content,
  ).replace('class="cai-bottom-sheet', 'class="cai-combobox__sheet cai-bottom-sheet');
  return inPhone(sheet, { key: cfg.id });
}

/** Chips for several choices, as React draws them under the field. */
export const chipsHtml = (values: string[]) =>
  `<ul class="cai-combobox__chips">${values
    .map(
      (v) =>
        `<li><button type="button" class="cai-chip" aria-pressed="true"><span class="cai-chip__label">${escapeHtml(labelOf(v))}<span class="cai-icon cai-combobox__remove" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="${X_PATH}"></path></svg></span></span></button></li>`,
    )
    .join('')}</ul>`;
