// One description of a divider, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// dividerCode.test.tsx checks the HTML against what the React component renders.

export type Orientation = 'horizontal' | 'vertical';
export type Variant = 'solid' | 'dashed';

export interface DividerConfig {
  orientation: Orientation;
  variant: Variant;
  label?: string;
}

export const ORIENTATIONS: Orientation[] = ['horizontal', 'vertical'];
export const VARIANTS: Variant[] = ['solid', 'dashed'];

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);

export function toHtml(cfg: DividerConfig): string {
  const classes = ['cai-divider'];
  if (cfg.orientation === 'vertical') classes.push('cai-divider--vertical');
  if (cfg.variant === 'dashed') classes.push('cai-divider--dashed');
  if (cfg.label) {
    classes.push('cai-divider--label');
    return `<div class="${classes.join(' ')}"><span class="cai-divider__label">${escapeHtml(cfg.label)}</span></div>`;
  }
  const orientation = cfg.orientation === 'vertical' ? ' aria-orientation="vertical"' : '';
  return `<hr class="${classes.join(' ')}"${orientation}>`;
}

/** The JSX for one divider, with no import line. */
export function dividerJsx(cfg: DividerConfig): string {
  const props: string[] = [];
  if (cfg.orientation === 'vertical') props.push('orientation="vertical"');
  if (cfg.variant === 'dashed') props.push('variant="dashed"');
  if (cfg.label) props.push(`label=${jsxAttr(cfg.label)}`);
  return `<Divider${props.map((p) => ` ${p}`).join('')} />`;
}

export const toReact = (cfg: DividerConfig) =>
  `import { Divider } from '@sanketux/react';\n\n${dividerJsx(cfg)}`;
