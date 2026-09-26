import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { cx } from '../utils/cx';
import {
  addDays,
  addMonths,
  clamp,
  dayOfWeek,
  formatLong,
  formatMonth,
  formatRange,
  isWithin,
  monthGrid,
  monthsBetween,
  nextRange,
  positionIn,
  startOfMonth,
  todayDate,
  weekdayNames,
  type DateRange,
  type ISODate,
} from './dates';

export type DatePickerLayout = 'auto' | 'side-by-side' | 'stacked';

export interface DatePickerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** One month, or two for the dual-month picker. */
  months?: 1 | 2;
  /**
   * Two months only. `side-by-side` shows two months with arrows to page through them.
   * `stacked` shows the months one under another in a list that scrolls, with no arrows.
   * `auto` is side by side from the tablet breakpoint (744px) and stacked below it; it is
   * decided in the browser, so a server render starts stacked.
   */
  layout?: DatePickerLayout;
  /**
   * Stacked only: how many months the list holds, from `minDate`'s month (or today's). It
   * stops sooner at `maxDate`. Set `minDate` if people need earlier months.
   */
  stackedMonths?: number;
  /** The picked range, when you control it. Dates are 'YYYY-MM-DD'. */
  value?: DateRange;
  /** The range to start with, when the picker keeps its own state. */
  defaultValue?: DateRange;
  /** Called on every pick, with `end` null until the second date is picked. */
  onChange?: (range: DateRange) => void;
  /** The earliest date people can pick. Earlier days are shown but cannot be picked. */
  minDate?: ISODate;
  /** The latest date people can pick. */
  maxDate?: ISODate;
  /** The month to open on. Defaults to the start date, then `minDate`, then today. */
  defaultMonth?: ISODate;
  /** Marks today. Defaults to this device's date; set it when rendering on a server. */
  today?: ISODate;
  /** Names the calendar for screen readers. */
  label?: string;
  /** The summary when nothing is picked. */
  placeholder?: ReactNode;
  /** A line under the calendar, such as why earlier days cannot be picked. */
  note?: ReactNode;
  /** 0 starts weeks on Sunday, as in the Figma library; 1 on Monday. */
  weekStartsOn?: 0 | 1;
}

const WIDE = '(min-width: 744px)';
/** The most weeks a month can span. */
const WEEKS = 6;

/** True from the tablet breakpoint, in the browser only. Servers and tests get false. */
function useWide(listen: boolean): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (!listen || typeof window === 'undefined' || !window.matchMedia) return () => {};
      const query = window.matchMedia(WIDE);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => listen && typeof window !== 'undefined' && !!window.matchMedia?.(WIDE).matches,
    () => false,
  );
}

const CaretLeft = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z" />
  </svg>
);
const CaretRight = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z" />
  </svg>
);

const POSITION_WORDS = {
  selected: 'selected',
  'range-start': 'start date',
  'in-range': 'in your dates',
  'range-end': 'end date',
} as const;

/**
 * A calendar for picking a date range, in one month or two. It knows nothing of product
 * rules: pass the earliest and latest dates as `minDate` and `maxDate`, and enforce the same
 * limits on the server.
 */
export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  {
    months = 1,
    layout = 'auto',
    stackedMonths = 12,
    value,
    defaultValue,
    onChange,
    minDate,
    maxDate,
    defaultMonth,
    today: todayProp,
    label = 'Dates',
    placeholder = 'Select a date range',
    note,
    weekStartsOn = 0,
    className,
    ...props
  },
  ref,
) {
  const baseId = `cai-dp-${useId().replace(/:/g, '')}`;
  const [now] = useState(() => todayProp ?? todayDate());
  const current = todayProp ?? now;

  const [internal, setInternal] = useState<DateRange>(defaultValue ?? { start: null, end: null });
  const range = value ?? internal;

  // The month the picker opens on. Side by side, the arrows move on from it. Stacked, the
  // list starts at the earliest month and scrolls to it.
  const [openMonth] = useState<ISODate>(() =>
    startOfMonth(defaultMonth ?? range.start ?? minDate ?? current),
  );
  const [pagedMonth, setPagedMonth] = useState<ISODate>(openMonth);

  const wide = useWide(months === 2 && layout === 'auto');
  const resolvedLayout =
    months === 1 ? null : layout === 'auto' ? (wide ? 'side-by-side' : 'stacked') : layout;
  const stacked = resolvedLayout === 'stacked';

  const listStart = startOfMonth(minDate ?? (openMonth < current ? openMonth : current));
  const firstMonth = stacked ? listStart : pagedMonth;
  const monthCount = stacked
    ? Math.max(
        1,
        Math.min(
          Math.max(stackedMonths, monthsBetween(listStart, openMonth) + 1),
          maxDate ? monthsBetween(listStart, maxDate) + 1 : Infinity,
        ),
      )
    : months;
  const shownMonths = Array.from({ length: monthCount }, (_, i) => addMonths(firstMonth, i));
  const lastMonth = shownMonths[shownMonths.length - 1]!;
  const lastShownDay = addDays(addMonths(lastMonth, 1), -1);

  const [focused, setFocused] = useState<ISODate | null>(null);
  const moveFocus = useRef(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // A stacked list opens scrolled to the month it opens on, not to the earliest month.
  useEffect(() => {
    if (!stacked) return;
    const target = listRef.current?.querySelector<HTMLElement>(`[data-month="${openMonth}"]`);
    if (listRef.current && target) listRef.current.scrollTop = target.offsetTop;
  }, [stacked, openMonth]);

  const selectable = (date: ISODate) => isWithin(date, minDate, maxDate);
  const shown = (date: ISODate) => date >= firstMonth && date <= lastShownDay;

  // The one day that Tab lands on: the focused day, else the start date, else the first
  // day that can be picked in view.
  const firstSelectableShown = () => {
    for (let d = clamp(firstMonth, minDate); d <= lastShownDay; d = addDays(d, 1)) {
      if (selectable(d)) return d;
    }
    return null;
  };
  const tabStop =
    [focused, range.start].find((d): d is ISODate => !!d && shown(d) && selectable(d)) ??
    firstSelectableShown();

  useEffect(() => {
    if (!moveFocus.current || !tabStop) return;
    moveFocus.current = false;
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-date="${tabStop}"]`)?.focus();
  });

  const pick = (date: ISODate) => {
    if (!selectable(date)) return;
    const next = nextRange(range, date);
    if (value === undefined) setInternal(next);
    setFocused(date);
    onChange?.(next);
  };

  const showMonth = (month: ISODate) => setPagedMonth(startOfMonth(month));
  const canGoBack = !minDate || firstMonth > startOfMonth(minDate);
  const canGoForward = !maxDate || lastMonth < startOfMonth(maxDate);

  const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const from = (event.target as HTMLElement).dataset.date;
    if (!from) return;
    const column = (dayOfWeek(from) - weekStartsOn + 7) % 7;
    const moves: Record<string, () => ISODate> = {
      ArrowLeft: () => addDays(from, -1),
      ArrowRight: () => addDays(from, 1),
      ArrowUp: () => addDays(from, -7),
      ArrowDown: () => addDays(from, 7),
      Home: () => addDays(from, -column),
      End: () => addDays(from, 6 - column),
      PageUp: () => addMonths(from, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(from, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    let to = clamp(move(), minDate, maxDate);
    // The stacked list has no arrows, so the focus stays inside the months it holds.
    if (stacked) to = clamp(to, firstMonth, lastShownDay);
    if (to === from) return;
    if (to < firstMonth) showMonth(to);
    else if (to > lastShownDay) showMonth(addMonths(to, 1 - monthCount));
    setFocused(to);
    moveFocus.current = true;
  };

  const summary = formatRange(range, current) ?? placeholder;

  const navButton = (direction: 'previous' | 'next') => {
    const enabled = direction === 'previous' ? canGoBack : canGoForward;
    return (
      <button
        type="button"
        className="cai-date-picker__nav"
        aria-label={direction === 'previous' ? 'Previous month' : 'Next month'}
        // aria-disabled, not disabled, so a focused button keeps focus at the end of the range.
        aria-disabled={enabled ? undefined : true}
        onClick={() => {
          if (enabled) showMonth(addMonths(firstMonth, direction === 'previous' ? -1 : 1));
        }}
      >
        <CaielumIcons glyph={direction === 'previous' ? <CaretLeft /> : <CaretRight />} />
      </button>
    );
  };
  const spacer = <span className="cai-date-picker__nav-spacer" aria-hidden="true" />;

  const renderMonth = (month: ISODate, index: number) => {
    const titleId = `${baseId}-month-${index}`;
    const weeks = monthGrid(month, weekStartsOn);
    const title = (
      <div
        className="cai-date-picker__title"
        id={titleId}
        aria-live={stacked ? undefined : 'polite'}
      >
        {formatMonth(month)}
      </div>
    );
    const header = stacked ? (
      <div className="cai-date-picker__header">{title}</div>
    ) : (
      <div className="cai-date-picker__header">
        {index === 0 ? navButton('previous') : spacer}
        {title}
        {index === monthCount - 1 ? navButton('next') : spacer}
      </div>
    );
    const grid = (
      <table
        role="grid"
        className="cai-date-picker__grid"
        aria-labelledby={titleId}
        onKeyDown={onGridKeyDown}
      >
        <thead>
          <tr>
            {weekdayNames(weekStartsOn).map((name) => (
              <th key={name} scope="col" abbr={name} className="cai-date-picker__weekday">
                {name[0]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((date, d) => {
                if (!date) return <td key={d} className="cai-date-picker__cell" />;
                const position = positionIn(range, date);
                const isToday = date === current;
                const words = [
                  isToday && 'today',
                  formatLong(date),
                  position && POSITION_WORDS[position],
                ].filter(Boolean);
                return (
                  <td
                    key={d}
                    className={cx(
                      'cai-date-picker__cell',
                      position && `cai-date-picker__cell--${position}`,
                    )}
                    aria-selected={position ? true : undefined}
                  >
                    <button
                      type="button"
                      className="cai-date-picker__day"
                      data-date={date}
                      tabIndex={date === tabStop ? 0 : -1}
                      aria-label={words.join(', ')}
                      aria-current={isToday ? 'date' : undefined}
                      aria-disabled={selectable(date) ? undefined : true}
                      onClick={() => pick(date)}
                    >
                      {Number(date.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
          {/* Every month is six weeks tall, so the picker keeps its height between months. */}
          {Array.from({ length: WEEKS - weeks.length }, (_, i) => (
            <tr key={`pad-${i}`} aria-hidden="true">
              {Array.from({ length: 7 }, (_, d) => (
                <td key={d} className="cai-date-picker__cell" />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
    return { header, grid };
  };

  const summaryLine = (
    <p className="cai-date-picker__summary" aria-live="polite">
      {summary}
    </p>
  );
  const noteLine = note ? <p className="cai-date-picker__note">{note}</p> : null;

  const setRefs = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  let body: ReactNode;
  if (months === 1) {
    const { header, grid } = renderMonth(firstMonth, 0);
    body = (
      <>
        {header}
        {summaryLine}
        {grid}
      </>
    );
  } else {
    body = (
      <>
        {summaryLine}
        <div className="cai-date-picker__months" ref={listRef}>
          {shownMonths.map((month, i) => {
            const { header, grid } = renderMonth(month, i);
            return (
              <div className="cai-date-picker__month" key={month} data-month={month}>
                {header}
                {grid}
              </div>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <div
      {...props}
      ref={setRefs}
      role="group"
      aria-label={label}
      className={cx(
        'cai-date-picker',
        months === 2 && 'cai-date-picker--dual',
        resolvedLayout && `cai-date-picker--${resolvedLayout}`,
        className,
      )}
    >
      {body}
      {noteLine}
    </div>
  );
});
