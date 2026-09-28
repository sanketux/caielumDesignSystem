// One description of a link, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// linkCode.test.tsx checks the HTML against what the React component renders.
import { ICONS, iconSvg, type IconKey } from '../button/icons';

export interface LinkConfig {
  label: string;
  href: string;
  icon?: IconKey | null;
  disabled?: boolean;
  /** Opens in a new tab, for another site. */
  newTab?: boolean;
}

/** Docs only: a still picture of hover, visited or keyboard focus. */
export type PseudoState = 'hover' | 'visited' | 'focus';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxText = (s: string) => (/[{}<>]/.test(s) ? `{${JSON.stringify(s)}}` : s);
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The markup, on one line so it can sit inside a sentence. */
export function toHtml(cfg: LinkConfig, options: { pseudo?: PseudoState } = {}): string {
  const attrs: string[] = [];
  if (!cfg.disabled) attrs.push(`href="${escapeHtml(cfg.href)}"`);
  if (cfg.newTab) attrs.push('target="_blank"', 'rel="noreferrer"');
  if (cfg.disabled) attrs.push('role="link"', 'aria-disabled="true"');
  attrs.push(`class="cai-link${options.pseudo ? ` pseudo-${options.pseudo}` : ''}"`);
  const icon = cfg.icon
    ? `<span class="cai-icon cai-link__icon" aria-hidden="true">${iconSvg(cfg.icon)}</span>`
    : '';
  return `<a ${attrs.join(' ')}>${escapeHtml(cfg.label)}${icon}</a>`;
}

/** The JSX for one link, with no import line. */
export function linkJsx(cfg: LinkConfig): string {
  const props = [`href=${jsxString(cfg.href)}`];
  if (cfg.newTab) props.push('target="_blank"', 'rel="noreferrer"');
  if (cfg.icon) props.push(`icon={<${ICONS[cfg.icon].component} />}`);
  if (cfg.disabled) props.push('disabled');
  return `<Link ${props.join(' ')}>${jsxText(cfg.label)}</Link>`;
}

/** A complete snippet: the imports, and the link inside its sentence. */
export function toReact(cfg: LinkConfig, sentence: [string, string] = ['', '']): string {
  let out = "import { Link } from '@sanketux/react';\n";
  if (cfg.icon) out += `import { ${ICONS[cfg.icon].component} } from '@phosphor-icons/react';\n`;
  const [before, after] = sentence;
  if (!before && !after) return `${out}\n${linkJsx(cfg)}`;
  return `${out}\n<p>\n  ${jsxText(before)}${linkJsx(cfg)}${jsxText(after)}\n</p>`;
}

/** The markup inside its sentence. */
export function sentenceHtml(cfg: LinkConfig, sentence: [string, string]): string {
  return `<p>\n  ${escapeHtml(sentence[0])}${toHtml(cfg)}${escapeHtml(sentence[1])}\n</p>`;
}
