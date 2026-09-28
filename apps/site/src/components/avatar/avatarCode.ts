// One description of an avatar, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// avatarCode.test.tsx checks the HTML against what the React component renders.
import { initialsOf } from '@sanketux/react';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarConfig {
  name: string;
  size: AvatarSize;
  /** Two letters to show instead of the ones taken from the name. */
  initials?: string;
  src?: string | null;
  /** The name is written beside it. */
  decorative?: boolean;
}

export const SIZES: AvatarSize[] = ['sm', 'md', 'lg'];
export const SIZE_NAMES: Record<AvatarSize, string> = {
  sm: 'sm · 32',
  md: 'md · 40',
  lg: 'lg · 56',
};

/** Illustrated sample portraits. Real pages use real photos. */
export const PEOPLE = {
  asha: { name: 'Asha Menon', src: '/people/asha.svg' },
  ravi: { name: 'Ravi Kumar', src: '/people/ravi.svg' },
  meera: { name: 'Meera Rao', src: '/people/meera.svg' },
} as const;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The two letters shown, as the React component picks them. */
export const shownInitials = (cfg: AvatarConfig) =>
  Array.from(cfg.initials ?? initialsOf(cfg.name))
    .slice(0, 2)
    .join('');

/** The markup, on one line, so avatars can sit in a row or beside a name. */
export function toHtml(cfg: AvatarConfig): string {
  const classes = ['cai-avatar'];
  if (cfg.size !== 'sm') classes.push(`cai-avatar--${cfg.size}`);
  const a11y = cfg.decorative
    ? ' aria-hidden="true"'
    : ` role="img" aria-label="${escapeHtml(cfg.name)}"`;
  const photo = cfg.src
    ? `<img class="cai-avatar__image" src="${escapeHtml(cfg.src)}" alt="">`
    : '';
  return `<span class="${classes.join(' ')}"${a11y}><span class="cai-avatar__initials" aria-hidden="true">${escapeHtml(shownInitials(cfg))}</span>${photo}</span>`;
}

/** The JSX for one avatar, with no import line. */
export function avatarJsx(cfg: AvatarConfig): string {
  const props = [`name=${jsxAttr(cfg.name)}`];
  if (cfg.initials !== undefined) props.push(`initials=${jsxAttr(cfg.initials)}`);
  if (cfg.src) props.push(`src=${jsxAttr(cfg.src)}`);
  if (cfg.size !== 'sm') props.push(`size="${cfg.size}"`);
  if (cfg.decorative) props.push('decorative');
  return `<Avatar ${props.join(' ')} />`;
}

/** A complete snippet: the import and the avatars. */
export function toReact(...avatars: AvatarConfig[]): string {
  return `import { Avatar } from '@sanketux/react';\n\n${avatars.map(avatarJsx).join('\n')}`;
}

/** For HTML pages with photos: a photo that fails is removed, so the initials under it show. */
export const toScript = () => `<script>
  // A photo that fails leaves the browser's broken-image icon. Remove it and the initials show.
  for (const img of document.querySelectorAll('.cai-avatar__image')) {
    if (img.complete && img.naturalWidth === 0) img.remove();
    else img.addEventListener('error', () => img.remove(), { once: true });
  }
</script>`;
