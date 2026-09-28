// One description of a bottom sheet, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// bottomSheetCode.test.tsx checks the HTML against what the React component renders.

export type SheetSize = 'compact' | 'tall';

export interface SheetConfig {
  id: string;
  size: SheetSize;
  title: string;
  subtitle?: string;
  hideHeader?: boolean;
  showClose?: boolean;
  /** On unless set to false. */
  showGrabber?: boolean;
  /** The footer button's label. No footer without one. */
  footer?: string;
  /** Docs only: the hairline a scrolled body draws. */
  scrolled?: boolean;
}

/** What goes in the body, in both formats. */
export interface SheetContent {
  html: string;
  jsx: string;
  /** Names the React snippet imports from @sanketux/react for the content. */
  uses?: string[];
}

export const SIZES: SheetSize[] = ['compact', 'tall'];
export const SIZE_NAMES: Record<SheetSize, string> = { compact: 'Compact', tall: 'Tall' };

/** Phosphor `x`, as CaielumIcons renders it. */
const CLOSE_ICON =
  '<span class="cai-icon cai-icon--sm" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path></svg></span>';

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);
const indent = (text: string, by: string) =>
  text
    .split('\n')
    .map((line) => (line ? by + line : line))
    .join('\n');

interface Variant {
  tag: 'dialog' | 'div';
  closeVisible: boolean;
  scrolled: boolean;
}

function markup(cfg: SheetConfig, content: string, v: Variant): string {
  const grabber = cfg.showGrabber !== false || !!cfg.hideHeader;
  const classes = ['cai-bottom-sheet'];
  if (cfg.size === 'tall') classes.push('cai-bottom-sheet--tall');
  if (v.scrolled) classes.push('cai-bottom-sheet--scrolled');
  const attrs = [`class="${classes.join(' ')}"`];
  if (v.tag === 'dialog') attrs.push(`id="${cfg.id}"`);
  attrs.push(`aria-labelledby="${cfg.id}-title"`);
  if (cfg.subtitle) attrs.push(`aria-describedby="${cfg.id}-subtitle"`);
  const header = cfg.hideHeader
    ? 'cai-bottom-sheet__header cai-bottom-sheet__header--hidden'
    : 'cai-bottom-sheet__header';
  const close = v.closeVisible
    ? 'cai-bottom-sheet__close'
    : 'cai-bottom-sheet__close cai-bottom-sheet__close--hidden';
  return [
    `<${v.tag} ${attrs.join(' ')}>`,
    ...(grabber ? ['  <div class="cai-bottom-sheet__grabber" aria-hidden="true"></div>'] : []),
    `  <div class="${header}">`,
    '    <div class="cai-bottom-sheet__copy">',
    `      <h2 class="cai-bottom-sheet__title" id="${cfg.id}-title">${escapeHtml(cfg.title)}</h2>`,
    ...(cfg.subtitle
      ? [
          `      <p class="cai-bottom-sheet__subtitle" id="${cfg.id}-subtitle">${escapeHtml(cfg.subtitle)}</p>`,
        ]
      : []),
    '    </div>',
    `    <button type="button" class="${close}" aria-label="Close">`,
    `      ${CLOSE_ICON}`,
    '    </button>',
    '  </div>',
    '  <div class="cai-bottom-sheet__body">',
    indent(content, '    '),
    '  </div>',
    ...(cfg.footer
      ? [
          '  <div class="cai-bottom-sheet__footer">',
          '    <button type="button" class="cai-button cai-button--primary cai-button--lg">',
          `      <span class="cai-button__label">${escapeHtml(cfg.footer)}</span>`,
          '    </button>',
          '  </div>',
        ]
      : []),
    `</${v.tag}>`,
  ].join('\n');
}

/**
 * The markup to copy. HTML has no drag, so the close button always shows: a sheet needs one
 * way to close that people can see.
 */
export function toHtml(cfg: SheetConfig, content: string): string {
  return markup(cfg, content, { tag: 'dialog', closeVisible: true, scrolled: false });
}

/** A still picture of the sheet for the docs, drawn as the React component draws it. */
export function toPreview(cfg: SheetConfig, content: string): string {
  const grabber = cfg.showGrabber !== false || !!cfg.hideHeader;
  return markup(cfg, content, {
    tag: 'div',
    closeVisible: !!cfg.showClose || !grabber,
    scrolled: !!cfg.scrolled,
  });
}

/** The BottomSheet element on its own. */
export function toJsx(cfg: SheetConfig, content: string): string {
  const props = [
    `id="${cfg.id}"`,
    'open={open}',
    'onClose={() => setOpen(false)}',
    `title=${jsxString(cfg.title)}`,
  ];
  if (cfg.subtitle) props.push(`subtitle=${jsxString(cfg.subtitle)}`);
  if (cfg.size === 'tall') props.push('size="tall"');
  if (cfg.hideHeader) props.push('hideHeader');
  if (cfg.showClose) props.push('showClose');
  if (cfg.showGrabber === false) props.push('showGrabber={false}');
  if (cfg.footer) {
    props.push(
      `footer={\n  <Button size="lg" onClick={() => setOpen(false)}>\n    ${cfg.footer}\n  </Button>\n}`,
    );
  }
  return [
    '<BottomSheet',
    indent(props.join('\n'), '  '),
    '>',
    indent(content, '  '),
    '</BottomSheet>',
  ].join('\n');
}

/** A complete snippet: the imports, the state and a trigger. */
export function toReact(cfg: SheetConfig, content: SheetContent, trigger: string): string {
  const names = ['BottomSheet', 'Button', ...(content.uses ?? [])].sort();
  return [
    `import { ${[...new Set(names)].join(', ')} } from '@sanketux/react';`,
    "import { useState } from 'react';",
    '',
    'export function Example() {',
    '  const [open, setOpen] = useState(false);',
    '  return (',
    '    <>',
    `      <Button intent="secondary" onClick={() => setOpen(true)}>`,
    `        ${trigger}`,
    '      </Button>',
    indent(toJsx(cfg, content.jsx), '      '),
    '    </>',
    '  );',
    '}',
  ].join('\n');
}

/** The button that opens the sheet on an HTML page. */
export function toTrigger(id: string, label: string): string {
  return [
    `<button type="button" class="cai-button cai-button--secondary cai-button--md" data-opens="${id}">`,
    `  <span class="cai-button__label">${escapeHtml(label)}</span>`,
    '</button>',
  ].join('\n');
}

/**
 * The script an HTML page needs. The browser keeps focus inside, closes on Escape and returns
 * focus to the trigger; this opens the sheet, closes it on a backdrop tap and draws the hairline.
 */
export function toScript(id: string): string {
  return [
    '<script>',
    `  const sheet = document.getElementById('${id}');`,
    `  const body = sheet.querySelector('.cai-bottom-sheet__body');`,
    `  document.querySelector('[data-opens="${id}"]').onclick = () => sheet.showModal();`,
    "  sheet.querySelector('.cai-bottom-sheet__close').onclick = () => sheet.close();",
    '  // A tap on the backdrop lands on the dialog itself, not on anything inside it.',
    '  sheet.onclick = (event) => event.target === sheet && sheet.close();',
    "  body.onscroll = () => sheet.classList.toggle('cai-bottom-sheet--scrolled', body.scrollTop > 0);",
    '</script>',
  ].join('\n');
}
