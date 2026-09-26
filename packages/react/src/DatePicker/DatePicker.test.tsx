import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker, type DatePickerProps } from './DatePicker';
import type { DateRange } from './dates';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

// The Figma demo month: today is 8 September 2026 and the earliest date is 23 September.
const limits = {
  today: '2026-09-08',
  minDate: '2026-09-23',
  note: 'You can pick dates from 23 Sep.',
} satisfies Partial<DatePickerProps>;

const day = (name: RegExp | string) => screen.getByRole('button', { name });
const cellOf = (button: HTMLElement) => button.closest('td')!;

describe('DatePicker', () => {
  it('shows the month as a labelled grid with weekday names', async () => {
    const { container } = render(<DatePicker {...limits} label="Travel dates" />);
    expect(screen.getByRole('group', { name: 'Travel dates' })).toHaveClass('cai-date-picker');
    const grid = screen.getByRole('grid', { name: 'September 2026' });
    const headers = within(grid).getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S']);
    expect(headers[0]).toHaveAttribute('abbr', 'Sunday');
    expect(screen.getByText('Select a date range')).toBeInTheDocument();
    expect(screen.getByText(limits.note)).toHaveClass('cai-date-picker__note');
    await expectNoAxeViolations(container);
  });

  it('marks days before the earliest date, and today', () => {
    render(<DatePicker {...limits} />);
    expect(day(/22 September 2026/)).toHaveAttribute('aria-disabled', 'true');
    expect(day(/23 September 2026/)).not.toHaveAttribute('aria-disabled');
    const today = day(/^today, Tuesday 8 September 2026/);
    expect(today).toHaveAttribute('aria-current', 'date');
  });

  it('picks a start and an end date, and summarises them', async () => {
    const onChange = vi.fn();
    const { container } = render(<DatePicker {...limits} onChange={onChange} />);
    await userEvent.click(day(/25 September/));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-09-25', end: null });
    expect(cellOf(day(/25 September/))).toHaveClass('cai-date-picker__cell--selected');
    expect(screen.getByText('25 Sep – pick an end date')).toBeInTheDocument();

    await userEvent.click(day(/29 September/));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-09-25', end: '2026-09-29' });
    expect(cellOf(day(/25 September.*start date/))).toHaveClass(
      'cai-date-picker__cell--range-start',
    );
    expect(cellOf(day(/27 September.*in your dates/))).toHaveClass(
      'cai-date-picker__cell--in-range',
    );
    expect(cellOf(day(/29 September.*end date/))).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('25 Sep – 29 Sep')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('ignores days before the earliest date', async () => {
    const onChange = vi.fn();
    render(<DatePicker {...limits} onChange={onChange} />);
    await userEvent.click(day(/20 September/));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('works controlled', async () => {
    function Controlled() {
      const [range, setRange] = useState<DateRange>({ start: '2026-09-25', end: null });
      return <DatePicker {...limits} value={range} onChange={setRange} />;
    }
    render(<Controlled />);
    await userEvent.click(day(/28 September/));
    expect(screen.getByText('25 Sep – 28 Sep')).toBeInTheDocument();
  });

  it('has one tab stop in the grid and moves with the arrow keys', async () => {
    render(
      <>
        <DatePicker {...limits} defaultValue={{ start: '2026-09-25', end: null }} />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab(); // Previous month is disabled but stays focusable.
    await userEvent.tab(); // Next month
    await userEvent.tab();
    expect(day(/25 September/)).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(day(/26 September/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(day(/\b3 October/)).toHaveFocus();
    expect(screen.getByRole('grid', { name: 'October 2026' })).toBeInTheDocument();
    await userEvent.keyboard('{ArrowUp}{Home}');
    expect(day(/20 September/)).not.toHaveFocus(); // Stops at the earliest date.
    expect(day(/23 September/)).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(day(/26 September/)).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('25 Sep – 26 Sep')).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('moves a month with Page Up and Page Down', async () => {
    render(<DatePicker {...limits} defaultValue={{ start: '2026-09-25', end: null }} />);
    day(/25 September/).focus();
    await userEvent.keyboard('{PageDown}');
    expect(day(/25 October/)).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    expect(day(/25 September/)).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    expect(day(/23 September/)).toHaveFocus(); // Not before the earliest date.
  });

  it('pages between months, but not before the earliest date or after the latest', async () => {
    render(<DatePicker {...limits} maxDate="2026-10-31" />);
    const previous = screen.getByRole('button', { name: 'Previous month' });
    const next = screen.getByRole('button', { name: 'Next month' });
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(previous);
    expect(screen.getByRole('grid', { name: 'September 2026' })).toBeInTheDocument();
    await userEvent.click(next);
    expect(screen.getByRole('grid', { name: 'October 2026' })).toBeInTheDocument();
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveFocus();
    await userEvent.click(previous);
    expect(screen.getByRole('grid', { name: 'September 2026' })).toBeInTheDocument();
  });

  it('shows two months side by side, with arrows to page through them', async () => {
    const { container } = render(
      <DatePicker
        {...limits}
        months={2}
        layout="side-by-side"
        defaultValue={{ start: '2026-09-25', end: '2026-10-02' }}
      />,
    );
    expect(container.firstElementChild).toHaveClass(
      'cai-date-picker',
      'cai-date-picker--dual',
      'cai-date-picker--side-by-side',
    );
    expect(screen.getAllByRole('grid')).toHaveLength(2);
    expect(screen.getByRole('grid', { name: 'October 2026' })).toBeInTheDocument();
    expect(container.querySelector('.cai-date-picker__summary')).toHaveTextContent(
      '25 Sep – 2 Oct',
    );
    expect(cellOf(day(/1 October.*in your dates/))).toHaveClass('cai-date-picker__cell--in-range');
    expect(screen.getAllByRole('button', { name: /month/ })).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('grid', { name: 'November 2026' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('stacks months in a scrolling list with no arrows', async () => {
    const { container } = render(<DatePicker {...limits} months={2} layout="stacked" />);
    expect(container.firstElementChild).toHaveClass('cai-date-picker--stacked');
    expect(screen.queryByRole('button', { name: /month/ })).toBeNull();
    const grids = screen.getAllByRole('grid');
    expect(grids).toHaveLength(12);
    expect(grids[0]).toHaveAccessibleName('September 2026');
    expect(grids[11]).toHaveAccessibleName('August 2027');
    await expectNoAxeViolations(container);
  });

  it('stops the stacked list at the latest date, and keeps the focus inside it', async () => {
    render(
      <DatePicker
        {...limits}
        months={2}
        layout="stacked"
        maxDate="2026-11-10"
        defaultValue={{ start: '2026-11-05', end: null }}
      />,
    );
    // From the earliest month, not the start date's, so earlier months are still reachable.
    expect(screen.getAllByRole('grid')).toHaveLength(3);
    expect(screen.getAllByRole('grid')[0]).toHaveAccessibleName('September 2026');
    day(/\b5 November/).focus();
    await userEvent.keyboard('{PageDown}');
    expect(day(/10 November/)).toHaveFocus();
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}');
    expect(day(/23 September/)).toHaveFocus();
    expect(screen.getByRole('grid', { name: 'September 2026' })).toBeInTheDocument();
  });

  it('chooses the layout from the screen width when left on auto', () => {
    // jsdom has no matchMedia, as on a server, so auto starts stacked.
    const { container } = render(<DatePicker {...limits} months={2} />);
    expect(container.firstElementChild).toHaveClass('cai-date-picker--stacked');
  });

  it('keeps six week rows in every month, so its height does not change', async () => {
    const { container } = render(
      <DatePicker today="2026-09-08" months={2} layout="side-by-side" defaultMonth="2026-11-01" />,
    );
    const rows = () =>
      [...container.querySelectorAll<HTMLTableSectionElement>('.cai-date-picker__grid tbody')].map(
        (b) => b.rows.length,
      );
    expect(rows()).toEqual([6, 6]); // November and December need five weeks each.
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument();
    expect(rows()).toEqual([6, 6]); // January needs six.
    const spare = container.querySelector('tbody tr[aria-hidden="true"]')!;
    expect(spare.querySelectorAll('td')).toHaveLength(7);
    expect(spare.querySelector('button')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('opens on the month given, and can start weeks on Monday', () => {
    render(<DatePicker today="2026-09-08" defaultMonth="2027-01-15" weekStartsOn={1} />);
    const grid = screen.getByRole('grid', { name: 'January 2027' });
    expect(within(grid).getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'Monday');
  });

  it('passes props to the wrapper and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<DatePicker ref={ref} {...limits} className="extra" data-testid="dp" />);
    expect(ref.current).toBe(screen.getByTestId('dp'));
    expect(ref.current).toHaveClass('cai-date-picker', 'extra');
  });
});
