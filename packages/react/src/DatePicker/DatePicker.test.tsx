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

// The Figma demo: today is 8 September 2026 and bookings open 15 days ahead.
const booking = {
  today: '2026-09-08',
  minDate: '2026-09-23',
  note: 'We take bookings from 23 Sep - 15 days ahead, so the trip is planned properly.',
} satisfies Partial<DatePickerProps>;

const day = (name: RegExp | string) => screen.getByRole('button', { name });
const cellOf = (button: HTMLElement) => button.closest('td')!;

describe('DatePicker', () => {
  it('shows the month as a labelled grid with weekday names', async () => {
    const { container } = render(<DatePicker {...booking} label="Travel dates" />);
    expect(screen.getByRole('group', { name: 'Travel dates' })).toHaveClass('cai-date-picker');
    const grid = screen.getByRole('grid', { name: 'September 2026' });
    const headers = within(grid).getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S']);
    expect(headers[0]).toHaveAttribute('abbr', 'Sunday');
    expect(screen.getByText('Select a date range')).toBeInTheDocument();
    expect(screen.getByText(booking.note)).toHaveClass('cai-date-picker__note');
    await expectNoAxeViolations(container);
  });

  it('marks days outside the booking window, and today', () => {
    render(<DatePicker {...booking} />);
    expect(day(/22 September 2026/)).toHaveAttribute('aria-disabled', 'true');
    expect(day(/23 September 2026/)).not.toHaveAttribute('aria-disabled');
    const today = day(/^today, Tuesday 8 September 2026/);
    expect(today).toHaveAttribute('aria-current', 'date');
  });

  it('picks a start and an end date, and summarises them', async () => {
    const onChange = vi.fn();
    const { container } = render(<DatePicker {...booking} onChange={onChange} />);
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

  it('ignores days outside the booking window', async () => {
    const onChange = vi.fn();
    render(<DatePicker {...booking} onChange={onChange} />);
    await userEvent.click(day(/20 September/));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('works controlled', async () => {
    function Controlled() {
      const [range, setRange] = useState<DateRange>({ start: '2026-09-25', end: null });
      return <DatePicker {...booking} value={range} onChange={setRange} />;
    }
    render(<Controlled />);
    await userEvent.click(day(/28 September/));
    expect(screen.getByText('25 Sep – 28 Sep')).toBeInTheDocument();
  });

  it('has one tab stop in the grid and moves with the arrow keys', async () => {
    render(
      <>
        <DatePicker {...booking} defaultValue={{ start: '2026-09-25', end: null }} />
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
    expect(day(/20 September/)).not.toHaveFocus(); // Clamped to the booking window.
    expect(day(/23 September/)).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(day(/26 September/)).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('25 Sep – 26 Sep')).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('moves a month with Page Up and Page Down', async () => {
    render(<DatePicker {...booking} defaultValue={{ start: '2026-09-25', end: null }} />);
    day(/25 September/).focus();
    await userEvent.keyboard('{PageDown}');
    expect(day(/25 October/)).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    expect(day(/25 September/)).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    expect(day(/23 September/)).toHaveFocus(); // Not before the booking window.
  });

  it('pages between months, but not before the booking window or after maxDate', async () => {
    render(<DatePicker {...booking} maxDate="2026-10-31" />);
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

  it('shows two months with the summary above them', async () => {
    const { container } = render(
      <DatePicker
        {...booking}
        months={2}
        defaultValue={{ start: '2026-09-25', end: '2026-10-02' }}
      />,
    );
    expect(container.firstElementChild).toHaveClass('cai-date-picker', 'cai-date-picker--dual');
    expect(screen.getAllByRole('grid').map((g) => g.getAttribute('aria-labelledby'))).toHaveLength(
      2,
    );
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

  it('fixes the dual layout when asked', () => {
    const { container } = render(<DatePicker {...booking} months={2} layout="stacked" />);
    expect(container.firstElementChild).toHaveClass('cai-date-picker--stacked');
  });

  it('greys the whole calendar and explains why when disabled', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <DatePicker
        {...booking}
        disabled
        rangeLabel="Flexible dates"
        note="You've chosen flexible dates. We'll suggest the best departure and confirm it with you."
        onChange={onChange}
      />,
    );
    const group = screen.getByRole('group');
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Flexible dates')).toBeInTheDocument();
    expect(day(/25 September/)).toHaveAttribute('aria-disabled', 'true');
    expect(day(/25 September/)).toHaveAttribute('tabindex', '-1');
    await userEvent.click(day(/25 September/));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Next month' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expectNoAxeViolations(container);
  });

  it('opens on the month given, and can start weeks on Monday', () => {
    render(<DatePicker today="2026-09-08" defaultMonth="2027-01-15" weekStartsOn={1} />);
    const grid = screen.getByRole('grid', { name: 'January 2027' });
    expect(within(grid).getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'Monday');
  });

  it('passes props to the wrapper and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<DatePicker ref={ref} {...booking} className="extra" data-testid="dp" />);
    expect(ref.current).toBe(screen.getByTestId('dp'));
    expect(ref.current).toHaveClass('cai-date-picker', 'extra');
  });
});
