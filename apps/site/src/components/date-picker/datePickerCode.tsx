// One description of a date picker, turned into React code and into the markup React renders.
// The HTML is React's own output, so the copied markup can never drift from the component.
import { DatePicker, type DatePickerProps } from '@caielum/react';
import { renderToStaticMarkup } from 'react-dom/server';

export interface PickerConfig {
  months?: 1 | 2;
  layout?: DatePickerProps['layout'];
  label?: string;
  /** Opens bookings this many days after today, as the enquiry form does. */
  leadDays?: number | null;
  maxDate?: string;
  start?: string | null;
  end?: string | null;
  disabled?: boolean;
  rangeLabel?: string;
  note?: string;
}

/** The Figma demo month: today is 8 September 2026 and bookings open 15 days ahead. */
export const DEMO = {
  today: '2026-09-08',
  minDate: '2026-09-23',
  note: 'We take bookings from 23 Sep - 15 days ahead, so the trip is planned properly.',
  flexibleNote:
    "You've chosen flexible dates. We'll suggest the best departure and confirm it with you.",
};

const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The markup for the Figma demo month, for static examples. */
export function toHtml(cfg: PickerConfig): string {
  return renderToStaticMarkup(
    <DatePicker
      months={cfg.months}
      layout={cfg.layout}
      label={cfg.label}
      today={DEMO.today}
      minDate={cfg.leadDays ? DEMO.minDate : undefined}
      maxDate={cfg.maxDate}
      defaultMonth="2026-09-01"
      defaultValue={{ start: cfg.start ?? null, end: cfg.end ?? null }}
      disabled={cfg.disabled}
      rangeLabel={cfg.rangeLabel}
      note={cfg.note}
    />,
  );
}

/** The JSX element on its own. */
export function toJsx(cfg: PickerConfig): string {
  const props: string[] = [];
  if (cfg.months === 2) props.push('months={2}');
  if (cfg.months === 2 && cfg.layout && cfg.layout !== 'auto') props.push(`layout="${cfg.layout}"`);
  if (cfg.label) props.push(`label=${jsxString(cfg.label)}`);
  if (cfg.leadDays) props.push('minDate={minDate}');
  if (cfg.maxDate) props.push(`maxDate="${cfg.maxDate}"`);
  if (cfg.start)
    props.push(
      `defaultValue={{ start: "${cfg.start}", end: ${cfg.end ? `"${cfg.end}"` : 'null'} }}`,
    );
  if (cfg.disabled) props.push('disabled');
  if (cfg.rangeLabel) props.push(`rangeLabel=${jsxString(cfg.rangeLabel)}`);
  if (cfg.note === DEMO.note && cfg.leadDays) {
    // The booking-window note names the first date, so it is computed like minDate.
    props.push(
      `note={\`We take bookings from \${formatShort(minDate)} - ${cfg.leadDays} days ahead, so the trip is planned properly.\`}`,
    );
  } else if (cfg.note) props.push(`note=${jsxString(cfg.note)}`);
  props.push('onChange={setDates}');
  return `<DatePicker\n  ${props.join('\n  ')}\n/>`;
}

/** A complete snippet: imports, the booking window when there is one, and the element. */
export function toReact(cfg: PickerConfig): string {
  if (!cfg.leadDays) return `import { DatePicker } from '@caielum/react';\n\n${toJsx(cfg)}`;
  const helpers = cfg.note === DEMO.note ? 'addDays, formatShort, todayDate' : 'addDays, todayDate';
  return (
    `import { DatePicker, ${helpers} } from '@caielum/react';\n\n` +
    `// Compute the window on every render, and enforce it on the server too.\n` +
    `const minDate = addDays(todayDate(), ${cfg.leadDays});\n\n${toJsx(cfg)}`
  );
}

/** The Figma Calendar day states, plus keyboard focus, for the states table. */
export const DAY_STATES = [
  { key: 'default', name: 'Default' },
  { key: 'hover', name: 'Hover' },
  { key: 'focus', name: 'Focus' },
  { key: 'selected', name: 'Selected' },
  { key: 'range-start', name: 'Range start' },
  { key: 'in-range', name: 'In range' },
  { key: 'range-end', name: 'Range end' },
  { key: 'today', name: 'Today' },
  { key: 'disabled', name: 'Disabled' },
  { key: 'empty', name: 'Empty' },
] as const;

export type DayStateKey = (typeof DAY_STATES)[number]['key'];

/** One day on its own, with the shipped classes. Hover and focus use the docs' pseudo classes. */
export function dayStateHtml(key: DayStateKey): string {
  if (key === 'empty')
    return '<table class="cai-date-picker__grid" role="presentation"><tbody><tr><td class="cai-date-picker__cell" style="height:44px"></td></tr></tbody></table>';
  const cell = ['selected', 'range-start', 'in-range', 'range-end'].includes(key)
    ? ` cai-date-picker__cell--${key}`
    : '';
  const pseudo = key === 'hover' || key === 'focus' ? ` pseudo-${key}` : '';
  const attrs = [
    `class="cai-date-picker__day${pseudo}"`,
    'type="button"',
    'tabindex="-1"',
    'aria-label="15, example"',
  ];
  if (key === 'today') attrs.push('aria-current="date"');
  if (key === 'disabled') attrs.push('aria-disabled="true"');
  return `<table class="cai-date-picker__grid" role="presentation"><tbody><tr><td class="cai-date-picker__cell${cell}"><button ${attrs.join(' ')}>15</button></td></tr></tbody></table>`;
}
