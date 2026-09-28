// One description of a dialog, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// dialogCode.test.tsx checks the HTML against what the React component renders.

export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogConfig {
  id: string;
  size: DialogSize;
  title: string;
  subtitle?: string;
  showClose?: boolean;
  alert?: boolean;
  /** The footer's buttons: an optional secondary one, then the primary one. No footer without. */
  footer?: { secondary?: string; primary: string };
  /** Focuses the primary button on open, the safe choice in a confirmation. */
  focusPrimary?: boolean;
  /** Docs only: the hairlines a scrolling body draws. */
  scrolled?: boolean;
  more?: boolean;
}

/** What goes in the body, in both formats. */
export interface DialogContent {
  html: string;
  jsx: string;
  /** Names the React snippet imports from @sanketux/react for the content. */
  uses?: string[];
}

export const SIZES: DialogSize[] = ['sm', 'md', 'lg'];
export const SIZE_NAMES: Record<DialogSize, string> = { sm: 'sm 460', md: 'md 640', lg: 'lg 820' };

/** Phosphor `x`, as CaielumIcons renders it. */
const CLOSE_ICON =
  '<span class="cai-icon cai-icon--sm" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path></svg></span>';

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);
const jsxText = (s: string) => (/[{}<>]/.test(s) ? `{${JSON.stringify(s)}}` : s);
const indent = (text: string, by: string) =>
  text
    .split('\n')
    .map((line) => (line ? by + line : line))
    .join('\n');

function buttonHtml(label: string, intent: 'primary' | 'secondary', autofocus = false): string {
  return [
    `<button type="button" class="cai-button cai-button--${intent} cai-button--md"${autofocus ? ' autofocus' : ''}>`,
    `  <span class="cai-button__label">${escapeHtml(label)}</span>`,
    '</button>',
  ].join('\n');
}

function markup(cfg: DialogConfig, content: string | undefined, tag: 'dialog' | 'div'): string {
  const classes = ['cai-dialog'];
  if (cfg.size !== 'sm') classes.push(`cai-dialog--${cfg.size}`);
  if (content !== undefined && cfg.scrolled) classes.push('cai-dialog--scrolled');
  if (content !== undefined && cfg.more) classes.push('cai-dialog--more');
  const attrs = [`class="${classes.join(' ')}"`];
  if (tag === 'dialog') attrs.push(`id="${cfg.id}"`);
  if (cfg.alert) attrs.push('role="alertdialog"');
  attrs.push(`aria-labelledby="${cfg.id}-title"`);
  if (cfg.subtitle) attrs.push(`aria-describedby="${cfg.id}-subtitle"`);
  return [
    `<${tag} ${attrs.join(' ')}>`,
    '  <div class="cai-dialog__header">',
    '    <div class="cai-dialog__copy">',
    `      <h2 class="cai-dialog__title" id="${cfg.id}-title">${escapeHtml(cfg.title)}</h2>`,
    ...(cfg.subtitle
      ? [
          `      <p class="cai-dialog__subtitle" id="${cfg.id}-subtitle">${escapeHtml(cfg.subtitle)}</p>`,
        ]
      : []),
    '    </div>',
    ...(cfg.showClose
      ? [
          '    <button type="button" class="cai-dialog__close" aria-label="Close">',
          `      ${CLOSE_ICON}`,
          '    </button>',
        ]
      : []),
    '  </div>',
    ...(content !== undefined
      ? ['  <div class="cai-dialog__body">', indent(content, '    '), '  </div>']
      : []),
    ...(cfg.footer
      ? [
          '  <div class="cai-dialog__footer">',
          ...(cfg.footer.secondary
            ? [indent(buttonHtml(cfg.footer.secondary, 'secondary'), '    ')]
            : []),
          indent(
            buttonHtml(cfg.footer.primary, 'primary', tag === 'dialog' && !!cfg.focusPrimary),
            '    ',
          ),
          '  </div>',
        ]
      : []),
    `</${tag}>`,
  ].join('\n');
}

/** The markup to copy. Pass no content for a dialog without a body, such as a confirmation. */
export function toHtml(cfg: DialogConfig, content?: string): string {
  return markup(cfg, content, 'dialog');
}

/** A still picture of the dialog for the docs, drawn as the React component draws it. */
export function toPreview(cfg: DialogConfig, content?: string): string {
  return markup(cfg, content, 'div');
}

/** The Dialog element on its own. */
export function toJsx(cfg: DialogConfig, content?: string): string {
  const props = [
    `id="${cfg.id}"`,
    'open={open}',
    'onClose={() => setOpen(false)}',
    `title=${jsxString(cfg.title)}`,
  ];
  if (cfg.subtitle) props.push(`subtitle=${jsxString(cfg.subtitle)}`);
  if (cfg.size !== 'sm') props.push(`size="${cfg.size}"`);
  if (cfg.showClose) props.push('showClose');
  if (cfg.alert) props.push('alert');
  const focus = !!cfg.footer && !!cfg.focusPrimary;
  if (focus) props.push('initialFocus={safe}');
  if (cfg.footer) {
    const buttons = [
      ...(cfg.footer.secondary
        ? [
            `<Button intent="secondary" onClick={() => setOpen(false)}>`,
            `  ${jsxText(cfg.footer.secondary)}`,
            '</Button>',
          ]
        : []),
      `<Button${focus ? ' ref={safe}' : ''} onClick={() => setOpen(false)}>`,
      `  ${jsxText(cfg.footer.primary)}`,
      '</Button>',
    ];
    props.push(
      cfg.footer.secondary
        ? `footer={\n  <>\n${indent(buttons.join('\n'), '    ')}\n  </>\n}`
        : `footer={\n${indent(buttons.join('\n'), '  ')}\n}`,
    );
  }
  if (content === undefined) return ['<Dialog', indent(props.join('\n'), '  '), '/>'].join('\n');
  return ['<Dialog', indent(props.join('\n'), '  '), '>', indent(content, '  '), '</Dialog>'].join(
    '\n',
  );
}

/** A complete snippet: the imports, the state and a trigger. */
export function toReact(cfg: DialogConfig, content: DialogContent | undefined, trigger: string) {
  const names = ['Button', 'Dialog', ...(content?.uses ?? [])].sort();
  const focus = !!cfg.footer && !!cfg.focusPrimary;
  return [
    `import { ${[...new Set(names)].join(', ')} } from '@sanketux/react';`,
    `import { ${focus ? 'useRef, useState' : 'useState'} } from 'react';`,
    '',
    'export function Example() {',
    '  const [open, setOpen] = useState(false);',
    ...(focus ? ['  const safe = useRef<HTMLButtonElement>(null);'] : []),
    '  return (',
    '    <>',
    `      <Button intent="secondary" onClick={() => setOpen(true)}>`,
    `        ${jsxText(trigger)}`,
    '      </Button>',
    indent(toJsx(cfg, content?.jsx), '      '),
    '    </>',
    '  );',
    '}',
  ].join('\n');
}

/** The button that opens the dialog on an HTML page. */
export function toTrigger(id: string, label: string): string {
  return [
    `<button type="button" class="cai-button cai-button--secondary cai-button--md" data-opens="${id}">`,
    `  <span class="cai-button__label">${escapeHtml(label)}</span>`,
    '</button>',
  ].join('\n');
}

/**
 * The script an HTML page needs. The browser keeps focus inside, closes on Escape and returns
 * focus to the trigger; this opens the dialog, closes it from its buttons, and draws the
 * hairlines when the body scrolls. A click on the backdrop does nothing.
 */
export function toScript(cfg: DialogConfig, hasBody: boolean): string {
  const lines = [
    '<script>',
    `  const dialog = document.getElementById('${cfg.id}');`,
    `  document.querySelector('[data-opens="${cfg.id}"]').onclick = () => dialog.showModal();`,
    '  // Every button in the footer, and the close button, closes it. Handle the choice here too.',
    "  dialog.querySelectorAll('.cai-dialog__footer button, .cai-dialog__close').forEach((button) => {",
    '    button.onclick = () => dialog.close();',
    '  });',
  ];
  if (hasBody) {
    lines.push(
      "  const body = dialog.querySelector('.cai-dialog__body');",
      '  const edges = () => {',
      "    dialog.classList.toggle('cai-dialog--scrolled', body.scrollTop > 0);",
      "    dialog.classList.toggle('cai-dialog--more', body.scrollTop + body.clientHeight < body.scrollHeight - 1);",
      '  };',
      '  body.onscroll = edges;',
      "  dialog.addEventListener('toggle', edges);",
    );
  }
  lines.push('</script>');
  return lines.join('\n');
}
