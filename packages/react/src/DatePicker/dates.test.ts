import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  formatLong,
  formatMonth,
  formatRange,
  isISODate,
  monthGrid,
  nextRange,
  positionIn,
  weekdayNames,
} from './dates';

describe('date arithmetic', () => {
  it('adds days across months, years and leap days', () => {
    expect(addDays('2026-09-30', 1)).toBe('2026-10-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-09-08', 15)).toBe('2026-09-23');
  });

  it('adds months, keeping the day where it can', () => {
    expect(addMonths('2026-09-25', 1)).toBe('2026-10-25');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28');
  });

  it('only accepts real dates', () => {
    expect(isISODate('2026-09-25')).toBe(true);
    expect(isISODate('2026-02-30')).toBe(false);
    expect(isISODate('25/09/2026')).toBe(false);
  });
});

describe('month grid', () => {
  it('lays September 2026 out as in the Figma library, starting on Sunday', () => {
    const weeks = monthGrid('2026-09-01');
    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([
      null,
      null,
      '2026-09-01',
      '2026-09-02',
      '2026-09-03',
      '2026-09-04',
      '2026-09-05',
    ]);
    expect(weeks[4]).toEqual([
      '2026-09-27',
      '2026-09-28',
      '2026-09-29',
      '2026-09-30',
      null,
      null,
      null,
    ]);
  });

  it('can start weeks on Monday', () => {
    expect(monthGrid('2026-09-01', 1)[0]![1]).toBe('2026-09-01');
    expect(weekdayNames(1)[0]).toBe('Monday');
    expect(weekdayNames()[0]).toBe('Sunday');
  });

  it('uses six rows when a month needs them', () => {
    expect(monthGrid('2026-08-01')).toHaveLength(6);
  });
});

describe('words', () => {
  it('names months and days in full', () => {
    expect(formatMonth('2026-09-25')).toBe('September 2026');
    expect(formatLong('2026-09-25')).toBe('Friday 25 September 2026');
  });

  it('summarises a range as in the Figma library', () => {
    expect(formatRange({ start: null, end: null })).toBeNull();
    expect(formatRange({ start: '2026-09-25', end: '2026-10-02' }, '2026-09-08')).toBe(
      '25 Sep – 2 Oct',
    );
    expect(formatRange({ start: '2026-09-25', end: null }, '2026-09-08')).toBe(
      '25 Sep – pick an end date',
    );
    expect(formatRange({ start: '2026-09-25', end: '2026-09-25' }, '2026-09-08')).toBe('25 Sep');
  });

  it('adds years across a year, or outside the current one', () => {
    expect(formatRange({ start: '2026-12-28', end: '2027-01-03' }, '2026-09-08')).toBe(
      '28 Dec 2026 – 3 Jan 2027',
    );
    expect(formatRange({ start: '2027-01-05', end: '2027-01-09' }, '2026-09-08')).toBe(
      '5 Jan 2027 – 9 Jan 2027',
    );
  });
});

describe('picking a range', () => {
  const empty = { start: null, end: null };

  it('starts, then ends a range', () => {
    const started = nextRange(empty, '2026-09-25');
    expect(started).toEqual({ start: '2026-09-25', end: null });
    expect(nextRange(started, '2026-09-29')).toEqual({ start: '2026-09-25', end: '2026-09-29' });
  });

  it('starts again when the second date is earlier, or after a full range', () => {
    expect(nextRange({ start: '2026-09-25', end: null }, '2026-09-24')).toEqual({
      start: '2026-09-24',
      end: null,
    });
    expect(nextRange({ start: '2026-09-25', end: '2026-09-29' }, '2026-09-27')).toEqual({
      start: '2026-09-27',
      end: null,
    });
  });

  it('picks one day when the start is clicked twice', () => {
    expect(nextRange({ start: '2026-09-25', end: null }, '2026-09-25')).toEqual({
      start: '2026-09-25',
      end: '2026-09-25',
    });
  });

  it('places each day in the Figma Calendar day states', () => {
    const range = { start: '2026-09-25', end: '2026-09-29' };
    expect(positionIn(range, '2026-09-25')).toBe('range-start');
    expect(positionIn(range, '2026-09-27')).toBe('in-range');
    expect(positionIn(range, '2026-09-29')).toBe('range-end');
    expect(positionIn(range, '2026-09-30')).toBeNull();
    expect(positionIn({ start: '2026-09-25', end: null }, '2026-09-25')).toBe('selected');
    expect(positionIn({ start: '2026-09-25', end: '2026-09-25' }, '2026-09-25')).toBe('selected');
  });
});
