// One description of a row of carousel dots, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// carouselDotsCode.test.tsx checks the HTML against what the React component renders.

export interface CarouselDotsConfig {
  /** The slide showing, from 1. */
  active: number;
  /** Slides. Six unless given. */
  count?: number;
  /** Words other than "Slide 2 of 6". */
  label?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);

export const labelOf = (cfg: CarouselDotsConfig) =>
  cfg.label ?? `Slide ${cfg.active} of ${cfg.count ?? 6}`;

/** The markup, one dot a line. */
export function toHtml(cfg: CarouselDotsConfig): string {
  const count = cfg.count ?? 6;
  const dots = Array.from(
    { length: count },
    (_, i) =>
      `  <span class="cai-carousel-dots__dot${i + 1 === cfg.active ? ' cai-carousel-dots__dot--active' : ''}"></span>`,
  );
  return `<div class="cai-carousel-dots" role="img" aria-label="${escapeHtml(labelOf(cfg))}">
${dots.join('\n')}
</div>`;
}

/** The JSX for one row, with no import line. */
export function dotsJsx(cfg: CarouselDotsConfig): string {
  const props = [`active={${cfg.active}}`];
  if (cfg.count !== undefined && cfg.count !== 6) props.push(`count={${cfg.count}}`);
  if (cfg.label !== undefined) props.push(`label=${jsxAttr(cfg.label)}`);
  return `<CarouselDots ${props.join(' ')} />`;
}

/** A complete snippet: the import and the row. */
export const toReact = (cfg: CarouselDotsConfig) =>
  `import { CarouselDots } from '@sanketux/react';\n\n${dotsJsx(cfg)}`;

/** The docs' stand-in photos, drawn in CSS: what each slide shows. */
export const SCENES = [
  'Houseboat, Alleppey',
  'Tea hills, Munnar',
  'Old fort, Jaipur',
  'Cliff beach, Varkala',
  'Dunes, Jaisalmer',
  'Lake palace, Udaipur',
];

/** A gallery card for the docs: a stand-in photo with the dots on its dark band. */
export const gallery = (cfg: CarouselDotsConfig, options: { band?: boolean } = {}) =>
  `<div class="cd-photo cd-photo--${cfg.active}${options.band === false ? ' cd-photo--bare' : ''}">${toHtml(cfg)}</div>`;

/** For HTML pages whose gallery moves without reloading: one function moves the dot. */
export const toScript = () => `<script>
  // Moves the active dot to a slide, counting from 1. It stretches as the last one shrinks.
  function setCarouselDots(row, active, label) {
    const dots = row.querySelectorAll('.cai-carousel-dots__dot');
    dots.forEach((dot, i) => dot.classList.toggle('cai-carousel-dots__dot--active', i + 1 === active));
    row.setAttribute('aria-label', label ?? 'Slide ' + active + ' of ' + dots.length);
  }
</script>`;
