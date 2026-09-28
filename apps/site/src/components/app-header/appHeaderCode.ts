// One description of an app header, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// appHeaderCode.test.tsx checks the HTML against what the React component renders.
import { toHtml as buttonHtml } from '../button/buttonCode';
import { ICONS, iconSvg, type IconKey } from '../button/icons';

export type HeaderType = 'actions' | 'icon' | 'logo';

export interface HeaderIcon {
  icon: IconKey;
  label: string;
}

export interface HeaderConfig {
  type: HeaderType;
  title: string;
  back?: boolean;
  /** The Tertiary Button's label, on the Title and actions type. */
  action?: string | null;
  icons: HeaderIcon[];
  titleAs?: 'h1' | 'h2' | 'div';
  elevated?: boolean;
  sticky?: boolean;
}

export const TYPES: HeaderType[] = ['actions', 'icon', 'logo'];
export const TYPE_NAMES: Record<HeaderType, string> = {
  actions: 'Title + Actions',
  icon: 'Title + Icon',
  logo: 'Logo + Icon',
};

export const SEARCH: HeaderIcon = { icon: 'search', label: 'Search' };
export const MENU: HeaderIcon = { icon: 'menu', label: 'Menu' };
export const SHARE: HeaderIcon = { icon: 'share', label: 'Share' };

/** The logo the docs show: the Caielum mark, linking home. */
export const LOGO_SRC = '/brand/caielum-mark-64.png';
export const LOGO_HTML = `<a href="/" aria-label="Caielum, home"><img src="${LOGO_SRC}" width="44" height="44" alt=""></a>`;

/** Phosphor arrow-left, as the component's back glyph draws it. */
const ARROW_LEFT =
  'M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);
const indent = (html: string, by: string) =>
  html
    .split('\n')
    .map((line) => by + line)
    .join('\n');

const iconButton = (label: string, svg: string, extra = '') =>
  [
    `<button type="button" class="cai-app-header__icon-button${extra}" aria-label="${escapeHtml(label)}">`,
    `  <span class="cai-icon cai-icon--lg" aria-hidden="true">${svg}</span>`,
    '</button>',
  ].join('\n');

/** What the type allows: the logo has no back button, and only Title + Actions has the Button. */
export function normalise(cfg: HeaderConfig): HeaderConfig {
  return {
    ...cfg,
    back: cfg.type !== 'logo' && !!cfg.back,
    action: cfg.type === 'actions' ? cfg.action : null,
    icons: cfg.icons.slice(0, 2),
  };
}

/** The markup. */
export function toHtml(input: HeaderConfig): string {
  const cfg = normalise(input);
  const classes = ['cai-app-header'];
  if (cfg.elevated) classes.push('cai-app-header--elevated');
  if (cfg.sticky) classes.push('cai-app-header--sticky');
  const tag = cfg.titleAs ?? 'h1';
  const lines = [`<header class="${classes.join(' ')}">`];
  if (cfg.back) {
    lines.push(
      indent(
        iconButton(
          'Back',
          `<svg viewBox="0 0 256 256" fill="currentColor"><path d="${ARROW_LEFT}"></path></svg>`,
          ' cai-app-header__back',
        ),
        '  ',
      ),
    );
  }
  if (cfg.type === 'logo') lines.push(`  <div class="cai-app-header__logo">${LOGO_HTML}</div>`);
  else lines.push(`  <${tag} class="cai-app-header__title">${escapeHtml(cfg.title)}</${tag}>`);
  if (cfg.action || cfg.icons.length) {
    lines.push('  <div class="cai-app-header__actions">');
    if (cfg.action) {
      lines.push(
        indent(
          buttonHtml({
            label: cfg.action,
            intent: 'tertiary',
            size: 'sm',
            content: 'label',
            state: 'default',
          }),
          '    ',
        ),
      );
    }
    for (const item of cfg.icons)
      lines.push(indent(iconButton(item.label, iconSvg(item.icon)), '    '));
    lines.push('  </div>');
  }
  lines.push('</header>');
  return lines.join('\n');
}

/** A complete snippet: the imports and the header. Handlers are named for the page to write. */
export function toReact(input: HeaderConfig): string {
  const cfg = normalise(input);
  const glyphs = [...new Set(cfg.icons.map((i) => ICONS[i.icon].component))];
  const props: string[] = [];
  if (cfg.type === 'logo') {
    props.push(
      `logo={\n    <a href="/" aria-label="Caielum, home">\n      <img src="${LOGO_SRC}" width={44} height={44} alt="" />\n    </a>\n  }`,
    );
  } else {
    props.push(`title=${jsxString(cfg.title)}`);
    if (cfg.titleAs && cfg.titleAs !== 'h1') props.push(`titleAs="${cfg.titleAs}"`);
  }
  if (cfg.back) props.push('onBack={goBack}');
  if (cfg.action)
    props.push(`action={{ label: ${JSON.stringify(cfg.action)}, onClick: onAction }}`);
  if (cfg.icons.length) {
    const items = cfg.icons.map(
      (i) =>
        `{ icon: <${ICONS[i.icon].component} />, label: ${JSON.stringify(i.label)}, onClick: open${ICONS[i.icon].component} }`,
    );
    props.push(`icons={[\n    ${items.join(',\n    ')},\n  ]}`);
  }
  if (cfg.elevated) props.push('elevated');
  if (cfg.sticky) props.push('sticky');
  let out = "import { AppHeader } from '@sanketux/react';\n";
  if (glyphs.length) out += `import { ${glyphs.join(', ')} } from '@phosphor-icons/react';\n`;
  return `${out}\n<AppHeader\n  ${props.join('\n  ')}\n/>`;
}

/** The lines that lift it once the page scrolls under it. */
export function scrollScript(): string {
  return [
    '<script>',
    '  // Lift the header on elevation e1 once the page has scrolled under it.',
    "  const header = document.querySelector('.cai-app-header');",
    "  const marker = document.createElement('div');",
    '  header.before(marker);',
    '  new IntersectionObserver(([entry]) => {',
    "    header.classList.toggle('cai-app-header--elevated', !entry.isIntersecting);",
    '  }).observe(marker);',
    '</script>',
  ].join('\n');
}

export const SCROLL_REACT = `import { AppHeader } from '@sanketux/react';
import { useEffect, useState } from 'react';

export function TripHeader({ onBack }: { onBack: () => void }) {
  const [scrolled, setScrolled] = useState(false);

  // Lift the header on elevation e1 once the page has scrolled under it.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 0);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return <AppHeader title="Kerala backwaters" onBack={onBack} sticky elevated={scrolled} />;
}`;
