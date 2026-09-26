// Content for the bottom sheet examples, built from the Radio and Checkbox code so the markup
// matches those components.
import { toHtml as checkboxHtml, toJsx as checkboxJsx } from '../checkbox/checkboxCode';
import { toHtml as radioHtml, toJsx as radioJsx } from '../radio/radioCode';
import type { SheetContent } from './bottomSheetCode';

interface Choice {
  value: string;
  label: string;
  checked?: boolean;
}

const indent = (text: string) =>
  text
    .split('\n')
    .map((line) => (line ? `  ${line}` : line))
    .join('\n');

/** Radios in the 16px inset, named by the sheet's title. */
export function radioGroup(sheetId: string, name: string, choices: Choice[]): SheetContent {
  const open = `class="cai-bottom-sheet__inset" role="radiogroup" aria-labelledby="${sheetId}-title"`;
  return {
    html: [
      `<div ${open}>`,
      ...choices.map((c) =>
        indent(radioHtml({ label: c.label, name, value: c.value, checked: c.checked })),
      ),
      '</div>',
    ].join('\n'),
    jsx: [
      `<div ${open.replace('class=', 'className=')}>`,
      ...choices.map((c) =>
        indent(radioJsx({ label: c.label, name, value: c.value, checked: c.checked })),
      ),
      '</div>',
    ].join('\n'),
    uses: ['Radio'],
  };
}

/** Checkboxes in the 16px inset, named by the sheet's title. */
export function checkboxGroup(sheetId: string, name: string, choices: Choice[]): SheetContent {
  const open = `class="cai-bottom-sheet__inset" role="group" aria-labelledby="${sheetId}-title"`;
  return {
    html: [
      `<div ${open}>`,
      ...choices.map((c) =>
        indent(checkboxHtml({ label: c.label, name, value: c.value, checked: c.checked })),
      ),
      '</div>',
    ].join('\n'),
    jsx: [
      `<div ${open.replace('class=', 'className=')}>`,
      ...choices.map((c) =>
        indent(checkboxJsx({ label: c.label, name, value: c.value, checked: c.checked })),
      ),
      '</div>',
    ].join('\n'),
    uses: ['Checkbox'],
  };
}

export const TIERS: Choice[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe', checked: true },
  { value: 'luxury', label: 'Luxury' },
];

export const STAYS: Choice[] = [
  { value: 'homestay', label: 'Homestay' },
  { value: 'guesthouse', label: 'Guesthouse' },
  { value: 'boutique', label: 'Boutique hotel', checked: true },
  { value: 'heritage', label: 'Heritage haveli' },
  { value: 'houseboat', label: 'Houseboat' },
  { value: 'hill-cottage', label: 'Hill cottage' },
  { value: 'tea-estate', label: 'Tea estate bungalow' },
  { value: 'treehouse', label: 'Treehouse' },
  { value: 'tent', label: 'Luxury tent' },
  { value: 'beach-villa', label: 'Beach villa' },
  { value: 'resort', label: 'Resort' },
  { value: 'palace', label: 'Palace hotel' },
  { value: 'farm-stay', label: 'Farm stay' },
  { value: 'lake-cabin', label: 'Lake cabin' },
  { value: 'desert-camp', label: 'Desert camp' },
  { value: 'hermitage', label: 'Monastery guesthouse' },
];

export const REGIONS: Choice[] = [
  { value: 'kashmir', label: 'Kashmir', checked: true },
  { value: 'ladakh', label: 'Ladakh' },
  { value: 'himachal', label: 'Himachal Pradesh' },
  { value: 'uttarakhand', label: 'Uttarakhand' },
  { value: 'rajasthan', label: 'Rajasthan', checked: true },
  { value: 'gujarat', label: 'Gujarat' },
  { value: 'goa', label: 'Goa' },
  { value: 'kerala', label: 'Kerala' },
  { value: 'karnataka', label: 'Karnataka' },
  { value: 'tamil-nadu', label: 'Tamil Nadu' },
  { value: 'sikkim', label: 'Sikkim' },
  { value: 'meghalaya', label: 'Meghalaya' },
  { value: 'andaman', label: 'Andaman Islands' },
];

export const SORTS: Choice[] = [
  { value: 'recommended', label: 'Recommended', checked: true },
  { value: 'price-low', label: 'Price, low to high' },
  { value: 'price-high', label: 'Price, high to low' },
  { value: 'duration', label: 'Shortest first' },
];

let pictures = 0;

/**
 * A still sheet on a phone screen, 390 by 745, the viewport the Figma dev rules design for.
 * Inert: it is a picture, so nothing in it takes focus or reaches screen readers twice.
 * `scrollTo` draws the content moved up by that much, as a scrolled sheet shows it; a picture
 * cannot be scrolled while its tab is hidden. Radios group by name across the whole page, so
 * each picture gets its own names, from `key` or a count.
 */
export function inPhone(
  sheet: string,
  options: { className?: string; scrollTo?: number; key?: string } = {},
) {
  const key = options.key ?? `p${++pictures}`;
  const cls = ['bs-phone', options.className].filter(Boolean).join(' ');
  const scrolled = options.scrollTo
    ? sheet.replace(
        /(class="cai-bottom-sheet__body">\s*<[a-z]+)/,
        `$1 style="margin-block-start: -${options.scrollTo}px"`,
      )
    : sheet;
  return [
    `<div class="${cls}" inert>`,
    '  <div class="bs-page"><span></span><span></span><span></span><span></span><span></span></div>',
    '  <div class="bs-scrim"></div>',
    scrolled.replace(/ name="([^"]+)"/g, ` name="$1-${key}"`),
    '</div>',
  ].join('\n');
}
