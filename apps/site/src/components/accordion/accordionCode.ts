// One description of an accordion, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// accordionCode.test.tsx checks the HTML against what the React component renders.

export interface AccordionItem {
  id: string;
  title: string;
  /** Plain text; each blank line starts a new paragraph. */
  body: string;
  open?: boolean;
}

export interface AccordionConfig {
  items: AccordionItem[];
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Only one open at a time. */
  single?: boolean;
  /** Docs only: draws the keyboard focus ring on the first item. */
  focus?: boolean;
}

export const FAQ: AccordionItem[] = [
  {
    id: 'included',
    title: 'What is included in the price?',
    body: 'Accommodation as per your selected tier, meals shown in the day plan, all transfers and sightseeing by private vehicle, driver allowance, toll and parking.',
  },
  {
    id: 'excluded',
    title: 'What is not included?',
    body: 'Flights and trains to the start of the trip, entry tickets, camera fees, tips and anything personal, such as laundry or phone calls.',
  },
  {
    id: 'change',
    title: 'Can I change the plan after booking?',
    body: 'Yes. Your trip manager can move days, swap hotels within the tier or add a night, up to 15 days before you travel.',
  },
];

/** Phosphor caret-down, as the component's glyph draws it. */
const CARET_DOWN =
  'M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxText = (s: string) => (/[{}<>]/.test(s) ? `{${JSON.stringify(s)}}` : s);
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);
const paragraphs = (body: string) => body.split(/\n\s*\n/).map((p) => p.trim());

/** One section's markup. `pseudo` adds the docs-only class that shows focus without a keyboard. */
export function itemHtml(
  item: AccordionItem,
  level: number = 3,
  options: { pseudo?: boolean; focus?: boolean } = {},
): string {
  const triggerClass =
    'cai-accordion__trigger' + (options.pseudo && options.focus ? ' pseudo-focus' : '');
  return [
    `<div class="cai-accordion" id="${item.id}">`,
    `  <h${level} class="cai-accordion__heading">`,
    `    <button type="button" class="${triggerClass}" id="${item.id}-trigger" aria-expanded="${!!item.open}" aria-controls="${item.id}-panel">`,
    `      <span class="cai-accordion__title">${escapeHtml(item.title)}</span>`,
    `      <span class="cai-icon cai-icon--sm cai-accordion__caret" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="${CARET_DOWN}"></path></svg></span>`,
    '    </button>',
    `  </h${level}>`,
    `  <div class="cai-accordion__panel" id="${item.id}-panel" role="region" aria-labelledby="${item.id}-trigger">`,
    '    <div class="cai-accordion__inner">',
    '      <div class="cai-accordion__content">',
    ...paragraphs(item.body).map((p) => `        <p>${escapeHtml(p)}</p>`),
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n');
}

/** Several sections, stacked 8px apart. The wrapper is plain layout, not a component. */
export function toHtml(cfg: AccordionConfig, options: { pseudo?: boolean } = {}): string {
  const items = cfg.items.map((item, i) =>
    itemHtml(item, cfg.headingLevel ?? 3, { pseudo: options.pseudo, focus: cfg.focus && i === 0 }),
  );
  if (items.length === 1) return items[0]!;
  return [
    '<div style="display: grid; gap: 8px">',
    ...items.map((html) =>
      html
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n'),
    ),
    '</div>',
  ].join('\n');
}

/**
 * The script an HTML page needs: each button flips its own section. With `single`, opening one
 * closes the others in the same group.
 */
export function toScript(cfg: AccordionConfig): string {
  const lines = [
    '<script>',
    "  document.querySelectorAll('.cai-accordion__trigger').forEach((button) => {",
    "    button.addEventListener('click', () => {",
    "      const open = button.getAttribute('aria-expanded') !== 'true';",
  ];
  if (cfg.single) {
    lines.push(
      '      // One at a time: close the others in this group first.',
      "      button.closest('.cai-accordion').parentElement",
      "        .querySelectorAll('.cai-accordion__trigger')",
      "        .forEach((other) => other.setAttribute('aria-expanded', 'false'));",
    );
  }
  lines.push(
    "      button.setAttribute('aria-expanded', String(open));",
    '    });',
    '  });',
    '</script>',
  );
  return lines.join('\n');
}

function itemJsx(item: AccordionItem, cfg: AccordionConfig, indent: string): string {
  const props = [`title=${jsxString(item.title)}`];
  if (cfg.headingLevel && cfg.headingLevel !== 3) props.push(`headingLevel={${cfg.headingLevel}}`);
  if (cfg.single) {
    props.push(`open={open === '${item.id}'}`);
    props.push(`onOpenChange={(next) => setOpen(next ? '${item.id}' : null)}`);
  } else if (item.open) {
    props.push('defaultOpen');
  }
  const open =
    props.join(' ').length > 60
      ? `<Accordion\n${indent}  ${props.join(`\n${indent}  `)}\n${indent}>`
      : `<Accordion ${props.join(' ')}>`;
  return [
    `${indent}${open}`,
    ...paragraphs(item.body).map((p) => `${indent}  <p>${jsxText(p)}</p>`),
    `${indent}</Accordion>`,
  ].join('\n');
}

/** A complete snippet: the import, any state, and the sections. */
export function toReact(cfg: AccordionConfig): string {
  if (cfg.single) {
    const first = cfg.items.find((i) => i.open)?.id;
    return [
      "import { Accordion } from '@sanketux/react';",
      "import { useState } from 'react';",
      '',
      'export function Faq() {',
      `  const [open, setOpen] = useState<string | null>(${first ? `'${first}'` : 'null'});`,
      '  return (',
      "    <div style={{ display: 'grid', gap: 8 }}>",
      ...cfg.items.map((item) => itemJsx(item, cfg, '      ')),
      '    </div>',
      '  );',
      '}',
    ].join('\n');
  }
  const body =
    cfg.items.length === 1
      ? itemJsx(cfg.items[0]!, cfg, '')
      : [
          "<div style={{ display: 'grid', gap: 8 }}>",
          ...cfg.items.map((item) => itemJsx(item, cfg, '  ')),
          '</div>',
        ].join('\n');
  return `import { Accordion } from '@sanketux/react';\n\n${body}`;
}
