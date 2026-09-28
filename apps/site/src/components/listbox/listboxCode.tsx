// One description of a listbox, turned into React code and into the markup React renders.
// The HTML is React's own output, so the copied markup can never drift from the component.
import { Listbox, Option, type ListboxMode, type ListboxOption } from '@sanketux/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ICONS, Icon, type IconKey } from '../button/icons';

export interface ListConfig {
  id?: string;
  label: string;
  mode?: ListboxMode;
  options: Array<Omit<ListboxOption, 'icon'> & { icon?: IconKey }>;
  value?: string | string[] | null;
  active?: string | null;
  emptyHint?: string;
}

const MODES: ListboxMode[] = ['single', 'single-radio', 'multi'];
export const MODE_NAMES: Record<ListboxMode, string> = {
  single: 'Single',
  'single-radio': 'Single radio',
  multi: 'Multi',
};
export { MODES };

/** The Figma examples. */
export const DESTINATIONS: ListConfig['options'] = [
  { value: 'kashmir', label: 'Kashmir', meta: '8 packages' },
  { value: 'karnataka', label: 'Karnataka', meta: '6 packages' },
  { value: 'kanyakumari', label: 'Kanyakumari', meta: '3 packages' },
  { value: 'kaziranga', label: 'Kaziranga', meta: '2 packages' },
  { value: 'kasol', label: 'Kasol', meta: '4 packages' },
  { value: 'kerala', label: 'Kerala', meta: '9 packages' },
  { value: 'kutch', label: 'Kutch', meta: '1 package' },
];
export const TIERS: ListConfig['options'] = [
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'premium', label: 'Premium' },
  { value: 'luxury', label: 'Luxury' },
];
export const TRIP_TYPES: ListConfig['options'] = [
  { value: 'honeymoon', label: 'Honeymoon' },
  { value: 'leisure', label: 'Leisure' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'culture', label: 'Culture' },
  { value: 'kids', label: 'Kids Paradise' },
];

const withIcons = (options: ListConfig['options']): ListboxOption[] =>
  options.map(({ icon, ...o }) => ({ ...o, icon: icon ? <Icon name={icon} /> : undefined }));

/** The markup React renders, for static examples. */
export function toHtml(cfg: ListConfig): string {
  const common = {
    listId: cfg.id ?? 'list',
    label: cfg.label,
    options: withIcons(cfg.options),
    activeValue: cfg.active ?? null,
    emptyHint: cfg.emptyHint,
  };
  return renderToStaticMarkup(
    cfg.mode === 'multi' ? (
      <Listbox {...common} mode="multi" defaultValue={(cfg.value as string[]) ?? []} />
    ) : (
      <Listbox {...common} mode={cfg.mode} defaultValue={(cfg.value as string) ?? null} />
    ),
  );
}

/** One option on its own, inside a list so its role is valid. For the states table. */
export function optionHtml(props: Parameters<typeof Option>[0]): string {
  return renderToStaticMarkup(
    <div className="cai-listbox">
      <ul className="cai-listbox__list" role="listbox" aria-label="Example">
        <Option {...props} />
      </ul>
    </div>,
  );
}

const str = (v: string) => `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/** One option as a JavaScript object literal. */
export function optionSource(o: ListConfig['options'][number]): string {
  const fields = [`value: ${str(o.value)}`, `label: ${str(o.label)}`];
  if (typeof o.meta === 'string') fields.push(`meta: ${str(o.meta)}`);
  if (o.icon) fields.push(`icon: <${ICONS[o.icon].component} />`);
  if (o.disabled) fields.push('disabled: true');
  return `  { ${fields.join(', ')} },`;
}

/** A complete snippet: imports, the options and the element. */
export function toReact(cfg: ListConfig): string {
  const icons = [...new Set(cfg.options.map((o) => o.icon).filter((k): k is IconKey => !!k))];
  const options = cfg.options.map(optionSource).join('\n');
  const props = [`label="${cfg.label}"`];
  if (cfg.mode && cfg.mode !== 'single') props.push(`mode="${cfg.mode}"`);
  props.push('options={options}');
  if (cfg.value !== undefined && cfg.value !== null)
    props.push(`defaultValue={${JSON.stringify(cfg.value)}}`);
  if (cfg.emptyHint) props.push(`emptyHint="${cfg.emptyHint}"`);
  props.push('onChange={setValue}');
  let out = `import { Listbox } from '@sanketux/react';\n`;
  if (icons.length)
    out += `import { ${icons.map((k) => ICONS[k].component).join(', ')} } from '@phosphor-icons/react';\n`;
  return `${out}\nconst options = [\n${options}\n];\n\n<Listbox\n  ${props.join('\n  ')}\n/>`;
}
