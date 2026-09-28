// One description of a badge, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// badgeCode.test.tsx checks the HTML against what the React component renders.
import { ICONS, iconSvg, type IconKey } from '../button/icons';

export type BadgeIntent = 'neutral' | 'info' | 'positive' | 'notice' | 'promotional';

export interface BadgeConfig {
  intent: BadgeIntent;
  label: string;
  icon?: IconKey | null;
}

export const INTENTS: BadgeIntent[] = ['neutral', 'info', 'positive', 'notice', 'promotional'];
export const INTENT_NAMES: Record<BadgeIntent, string> = {
  neutral: 'Neutral',
  info: 'Info',
  positive: 'Positive',
  notice: 'Notice',
  promotional: 'Promotional',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxText = (s: string) => (/[{}<>]/.test(s) ? `{${JSON.stringify(s)}}` : s);

/** The markup, on one line, so badges can sit inside a sentence or a card's row. */
export function toHtml(cfg: BadgeConfig): string {
  const classes = ['cai-badge'];
  if (cfg.intent !== 'neutral') classes.push(`cai-badge--${cfg.intent}`);
  const icon = cfg.icon
    ? `<span class="cai-icon cai-badge__icon" aria-hidden="true">${iconSvg(cfg.icon)}</span>`
    : '';
  return `<span class="${classes.join(' ')}">${icon}<span class="cai-badge__label">${escapeHtml(cfg.label)}</span></span>`;
}

/** The JSX for one badge, with no import line. */
export function badgeJsx(cfg: BadgeConfig): string {
  const props: string[] = [];
  if (cfg.intent !== 'neutral') props.push(`intent="${cfg.intent}"`);
  if (cfg.icon) props.push(`icon={<${ICONS[cfg.icon].component} />}`);
  return `<Badge${props.length ? ` ${props.join(' ')}` : ''}>${jsxText(cfg.label)}</Badge>`;
}

/** A complete snippet: the imports and the badges. */
export function toReact(...badges: BadgeConfig[]): string {
  const icons = [...new Set(badges.flatMap((b) => (b.icon ? [ICONS[b.icon].component] : [])))];
  let out = "import { Badge } from '@sanketux/react';\n";
  if (icons.length) out += `import { ${icons.join(', ')} } from '@phosphor-icons/react';\n`;
  return `${out}\n${badges.map(badgeJsx).join('\n')}`;
}
