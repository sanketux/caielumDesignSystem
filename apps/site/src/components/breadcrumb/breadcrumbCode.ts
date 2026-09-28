// One description of a breadcrumb, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// breadcrumbCode.test.tsx checks the HTML against what the React component renders.
import type { BreadcrumbItem } from '@sanketux/react';

export interface BreadcrumbConfig {
  items: BreadcrumbItem[];
  /** The nav's name. Breadcrumb unless given. */
  label?: string;
  maxItems?: number;
  variant?: 'trail' | 'back';
}

/** The trail the docs use: a package page, four levels down. */
export const TRAIL: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Packages', href: '/packages' },
  { label: 'Kerala', href: '/packages/kerala' },
  { label: 'Munnar', href: '/packages/kerala/munnar' },
  { label: 'Kerala Backwaters & Hills Escape' },
];

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsString = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** How many levels, after the first, are hidden: the React component's rule. */
export function hiddenCount(count: number, maxItems?: number): number {
  if (maxItems === undefined || count <= maxItems) return 0;
  return Math.max(0, count - 1 - Math.max(1, Math.floor(maxItems) - 2));
}

export function toHtml(cfg: BreadcrumbConfig): string {
  const open = `<nav class="cai-breadcrumb" aria-label="${escapeHtml(cfg.label ?? 'Breadcrumb')}">`;
  const { items } = cfg;
  const href = (item: BreadcrumbItem) =>
    item.href === undefined ? '' : ` href="${escapeHtml(item.href)}"`;

  if (cfg.variant === 'back') {
    const parent = items[items.length - 2];
    if (!parent) return '';
    return `${open}
  <a class="cai-breadcrumb__back"${href(parent)}>${escapeHtml(parent.label)}</a>
</nav>`;
  }

  const last = items.length - 1;
  const hidden = hiddenCount(items.length, cfg.maxItems);
  const lines: string[] = [];
  items.forEach((item, i) => {
    if (i === 1 && hidden > 0) {
      const name = `Show ${hidden} more ${hidden === 1 ? 'level' : 'levels'}`;
      lines.push(
        `<li class="cai-breadcrumb__item">\n      <button class="cai-breadcrumb__more" type="button" aria-label="${name}">…</button>\n    </li>`,
      );
    }
    const attrs = i > 0 && i <= hidden ? ' hidden' : '';
    const inner =
      i === last
        ? `<span class="cai-breadcrumb__current" aria-current="page">${escapeHtml(item.label)}</span>`
        : `<a class="cai-breadcrumb__link"${href(item)}>${escapeHtml(item.label)}</a>`;
    lines.push(`<li class="cai-breadcrumb__item"${attrs}>${inner}</li>`);
  });
  return `${open}
  <ol class="cai-breadcrumb__list">
    ${lines.join('\n    ')}
  </ol>
</nav>`;
}

/** The JSX, with the items as a constant above it when there are any. */
export function toReact(cfg: BreadcrumbConfig): string {
  const items = cfg.items
    .map(
      (item) =>
        `  { label: ${jsString(item.label)}${item.href === undefined ? '' : `, href: ${jsString(item.href)}`} },`,
    )
    .join('\n');
  const props = ['items={trail}'];
  if (cfg.label !== undefined && cfg.label !== 'Breadcrumb')
    props.push(`label=${jsxAttr(cfg.label)}`);
  if (cfg.maxItems !== undefined) props.push(`maxItems={${cfg.maxItems}}`);
  if (cfg.variant === 'back') props.push('variant="back"');
  return `import { Breadcrumb } from '@sanketux/react';

const trail = [
${items}
];

<Breadcrumb ${props.join(' ')} />`;
}

/** For a trail with hidden levels: the ellipsis shows them. */
export const toScript = () => `<script>
  // The ellipsis shows the levels it stands for, then goes, and focus moves to the first of them.
  for (const more of document.querySelectorAll('.cai-breadcrumb__more')) {
    more.addEventListener('click', () => {
      const item = more.closest('.cai-breadcrumb__item');
      for (const level of item.parentElement.querySelectorAll('.cai-breadcrumb__item[hidden]')) {
        level.hidden = false;
      }
      item.nextElementSibling.querySelector('a')?.focus();
      item.remove();
    });
  }
</script>`;
