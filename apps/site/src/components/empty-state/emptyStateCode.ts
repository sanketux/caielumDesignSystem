// One description of an empty state, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// emptyStateCode.test.tsx checks the HTML against what the React component renders.

export type IllustrationKey = 'packages' | 'bookings';

export interface EmptyStateConfig {
  title: string;
  message?: string;
  illustration?: IllustrationKey | null;
  /** The button's label, when there is one. */
  action?: string | null;
  /** Ties the title to the region in HTML. React makes its own. */
  id?: string;
}

/** Figma's two artworks, exported to the docs site. */
export const ILLUSTRATIONS: Record<IllustrationKey, { src: string; name: string }> = {
  packages: { src: '/illustrations/no-packages.svg', name: 'No packages' },
  bookings: { src: '/illustrations/no-bookings.svg', name: 'No bookings' },
};

/** Figma's copy, and the sample the docs use. */
export const SAMPLE: EmptyStateConfig = {
  title: 'We can customise this trip for you',
  message: "Tell us where you want to go and we'll see what we can shape.",
  illustration: 'packages',
  action: 'Ask us about this destination',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);
const jsxText = (s: string) => (/[{}<>]/.test(s) ? `{${JSON.stringify(s)}}` : s);

export function toHtml(cfg: EmptyStateConfig): string {
  const id = cfg.id ?? 'empty-title';
  const lines = [`<section class="cai-empty-state" aria-labelledby="${id}">`];
  if (cfg.illustration) {
    lines.push(
      `  <img class="cai-empty-state__illustration" src="${ILLUSTRATIONS[cfg.illustration].src}" alt="">`,
    );
  }
  lines.push('  <div class="cai-empty-state__copy">');
  lines.push(`    <h2 class="cai-empty-state__title" id="${id}">${escapeHtml(cfg.title)}</h2>`);
  if (cfg.message) {
    lines.push(`    <p class="cai-empty-state__message">${escapeHtml(cfg.message)}</p>`);
  }
  lines.push('  </div>');
  if (cfg.action) {
    lines.push(
      `  <button class="cai-button cai-button--primary cai-button--md cai-empty-state__action" type="button">`,
      `    <span class="cai-button__label">${escapeHtml(cfg.action)}</span>`,
      '  </button>',
    );
  }
  lines.push('</section>');
  return lines.join('\n');
}

export function toReact(cfg: EmptyStateConfig): string {
  const props = [`title=${jsxAttr(cfg.title)}`];
  if (cfg.message) props.push(`message=${jsxAttr(cfg.message)}`);
  if (cfg.illustration) props.push(`illustration="${ILLUSTRATIONS[cfg.illustration].src}"`);
  if (cfg.action) props.push(`action={<Button>${jsxText(cfg.action)}</Button>}`);
  const imports = cfg.action ? 'Button, EmptyState' : 'EmptyState';
  return `import { ${imports} } from '@sanketux/react';

<EmptyState
  ${props.join('\n  ')}
/>`;
}
