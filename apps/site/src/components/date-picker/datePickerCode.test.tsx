import { describe, expect, it } from 'vitest';
import { DEMO, dayStateHtml, DAY_STATES, toHtml, toReact } from './datePickerCode';

describe('date picker docs code', () => {
  it('renders the Figma demo month with the shipped classes', () => {
    const html = toHtml({ daysAhead: 15, note: DEMO.note, start: '2026-09-25', end: '2026-09-29' });
    expect(html).toContain('class="cai-date-picker"');
    expect(html).toContain('September 2026');
    expect(html).toContain('cai-date-picker__cell--range-start');
    expect(html).toContain('25 Sep – 29 Sep');
  });

  it('computes the earliest date in the copied code instead of fixing one', () => {
    const code = toReact({ months: 2, daysAhead: 15, note: DEMO.note });
    expect(code).toContain(
      "import { DatePicker, addDays, formatShort, todayDate } from '@sanketux/react';",
    );
    expect(code).toContain('const minDate = addDays(todayDate(), 15);');
    expect(code).toContain('months={2}');
    expect(code).toContain('${formatShort(minDate)}');
    expect(code).not.toMatch(/booking|flexible/i);
    expect(code).not.toContain('23 Sep');
  });

  it('shows every Figma Calendar day state', () => {
    expect(DAY_STATES.map((s) => s.name)).toEqual([
      'Default',
      'Hover',
      'Focus',
      'Selected',
      'Range start',
      'In range',
      'Range end',
      'Today',
      'Disabled',
      'Empty',
    ]);
    expect(dayStateHtml('range-end')).toContain('cai-date-picker__cell--range-end');
    expect(dayStateHtml('today')).toContain('aria-current="date"');
  });
});
