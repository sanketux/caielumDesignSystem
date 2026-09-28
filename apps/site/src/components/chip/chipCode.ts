// One description of a chip row, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// chipCode.test.tsx checks the HTML against what the React component renders.
import { ICONS, iconSvg, type IconKey } from '../button/icons';

export interface ChipItem {
  value: string;
  label: string;
  icon?: IconKey | null;
}

export interface ChipConfig {
  /** Names the row for screen readers, such as "Themes". */
  label: string;
  chips: ChipItem[];
  /** The values that are on. */
  selected: string[];
  /** One at a time: turning one on turns the others off. */
  single?: boolean;
  disabled?: boolean;
}

/** Docs only: a still picture of hover, pressed or keyboard focus. */
export type PseudoState = 'hover' | 'pressed' | 'focus';

export const THEMES: ChipItem[] = [
  { value: 'beaches', label: 'Beaches' },
  { value: 'hills', label: 'Hills' },
  { value: 'heritage', label: 'Heritage' },
  { value: 'wildlife', label: 'Wildlife' },
  { value: 'backwaters', label: 'Backwaters' },
];

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxText = (s: string) => (/[{}<>]/.test(s) ? `{${JSON.stringify(s)}}` : s);

/** One chip's markup. */
export function chipHtml(
  item: ChipItem,
  on: boolean,
  options: { disabled?: boolean; pseudo?: PseudoState } = {},
): string {
  const cls = options.pseudo ? `cai-chip pseudo-${options.pseudo}` : 'cai-chip';
  const attrs = [`type="button"`, `class="${cls}"`, `aria-pressed="${on}"`];
  if (options.disabled) attrs.push('disabled');
  const icon = item.icon
    ? `<span class="cai-icon cai-chip__icon" aria-hidden="true">${iconSvg(item.icon)}</span>`
    : '';
  return `<button ${attrs.join(' ')}>${icon}<span class="cai-chip__label">${escapeHtml(item.label)}</span></button>`;
}

/** The row: a labelled group whose chips wrap, 8 apart. The wrapper is plain layout. */
export function toHtml(cfg: ChipConfig): string {
  return [
    `<div role="group" aria-label="${escapeHtml(cfg.label)}" style="display: flex; flex-wrap: wrap; gap: 8px">`,
    ...cfg.chips.map(
      (item) =>
        `  ${chipHtml(item, cfg.selected.includes(item.value), { disabled: cfg.disabled })}`,
    ),
    '</div>',
  ].join('\n');
}

/** The script an HTML page needs: each chip flips its own aria-pressed. */
export function toScript(cfg: Pick<ChipConfig, 'single'>): string {
  if (cfg.single) {
    return [
      '<script>',
      "  document.querySelectorAll('.cai-chip').forEach((chip) => {",
      "    chip.addEventListener('click', () => {",
      '      // One at a time: turn the others in this row off, and this one on.',
      "      chip.parentElement.querySelectorAll('.cai-chip').forEach((other) => {",
      "        other.setAttribute('aria-pressed', String(other === chip));",
      '      });',
      '    });',
      '  });',
      '</script>',
    ].join('\n');
  }
  return [
    '<script>',
    "  document.querySelectorAll('.cai-chip').forEach((chip) => {",
    "    chip.addEventListener('click', () => {",
    "      const on = chip.getAttribute('aria-pressed') !== 'true';",
    "      chip.setAttribute('aria-pressed', String(on));",
    '    });',
    '  });',
    '</script>',
  ].join('\n');
}

function chipJsx(item: ChipItem, cfg: ChipConfig, indent: string): string {
  const props: string[] = [];
  if (item.icon) props.push(`icon={<${ICONS[item.icon].component} />}`);
  if (cfg.single) {
    props.push(`selected={theme === '${item.value}'}`);
    props.push(`onSelectedChange={() => setTheme('${item.value}')}`);
  } else if (cfg.selected.includes(item.value)) {
    props.push('defaultSelected');
  }
  if (cfg.disabled) props.push('disabled');
  const open = props.length ? `<Chip ${props.join(' ')}>` : '<Chip>';
  if (open.length + indent.length > 80) {
    return `${indent}<Chip\n${indent}  ${props.join(`\n${indent}  `)}\n${indent}>\n${indent}  ${jsxText(item.label)}\n${indent}</Chip>`;
  }
  return `${indent}${open}${jsxText(item.label)}</Chip>`;
}

/** A complete snippet: the imports, any state, and the row. */
export function toReact(cfg: ChipConfig): string {
  const icons = [...new Set(cfg.chips.flatMap((c) => (c.icon ? [ICONS[c.icon].component] : [])))];
  const imports = ["import { Chip } from '@sanketux/react';"];
  if (cfg.single) imports.push("import { useState } from 'react';");
  if (icons.length) imports.push(`import { ${icons.join(', ')} } from '@phosphor-icons/react';`);
  const open = `<div role="group" aria-label=${JSON.stringify(cfg.label)} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>`;
  if (cfg.single) {
    const first = cfg.selected[0] ?? cfg.chips[0]?.value ?? '';
    return [
      ...imports,
      '',
      'export function ThemePicker() {',
      `  const [theme, setTheme] = useState('${first}');`,
      '  return (',
      `    ${open}`,
      ...cfg.chips.map((item) => chipJsx(item, cfg, '      ')),
      '    </div>',
      '  );',
      '}',
    ].join('\n');
  }
  return [
    ...imports,
    '',
    open,
    ...cfg.chips.map((item) => chipJsx(item, cfg, '  ')),
    '</div>',
  ].join('\n');
}
