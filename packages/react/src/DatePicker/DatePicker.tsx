import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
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
   * Two months only. `auto` puts them side by side from the tablet breakpoint (744px) and
   * stacks them below it. The other values fix the layout.
   */
  layout?: DatePickerLayout;
  /** The picked range, when you control it. Dates are 'YYYY-MM-DD'. */
  value?: DateRange;
  /** The range to start with, when the picker keeps its own state. */
  defaultValue?: DateRange;
  /** Called on every pick, with `end` null until the second date is picked. */
  onChange?: (range: DateRange) => void;
  /** The first date people can pick, such as the start of the booking window. */
  minDate?: ISODate;
  /** The last date people can pick. */
  maxDate?: ISODate;
  /** The month to open on. Defaults to the start date, then `minDate`, then today. */
  defaultMonth?: ISODate;
  /** Marks today. Defaults to this device's date; set it when rendering on a server. */
  today?: ISODate;
  /** Greys the whole calendar, for example when flexible dates are chosen. Say why in `note`. */
  disabled?: boolean;
  /** Names the calendar for screen readers. */
  label?: string;
  /** The summary when nothing is picked. */
  placeholder?: ReactNode;
  /** Replaces the summary, for example "Flexible dates" when disabled. */
  rangeLabel?: ReactNode;
  /** A line under the grid, such as the booking window. */
  note?: ReactNode;
  /** 0 starts weeks on Sunday, as in the Figma library; 1 on Monday. */
  weekStartsOn?: 0 | 1;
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
 * A calendar for picking a date range, in one month or two. It follows the booking rules you
 * give it (`minDate`, `maxDate`); enforce the same rules on the server.
 */
export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  {
    months = 1,
    layout = 'auto',
    value,
    defaultValue,
    onChange,
    minDate,
    maxDate,
    defaultMonth,
    today: todayProp,
    disabled = false,
    label = 'Dates',
    placeholder = 'Select a date range',
    rangeLabel,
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

  const [firstMonth, setFirstMonth] = useState<ISODate>(() =>
    startOfMonth(defaultMonth ?? range.start ?? minDate ?? current),
  );
  const visibleMonths = Array.from({ length: months }, (_, i) => addMonths(firstMonth, i));
  const lastMonth = visibleMonths[visibleMonths.length - 1]!;
  const lastVisibleDay = addDays(addMonths(lastMonth, 1), -1);

  const [focused, setFocused] = useState<ISODate | null>(null);
  const moveFocus = useRef(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectable = (date: ISODate) => !disabled && isWithin(date, minDate, maxDate);
  const visible = (date: ISODate) => date >= firstMonth && date <= lastVisibleDay;

  // The one day that Tab lands on: the focused day, else the start date, else the first
  // day that can be picked in view.
  const firstSelectableInView = () => {
    for (let d = clamp(firstMonth, minDate); d <= lastVisibleDay; d = addDays(d, 1)) {
      if (selectable(d)) return d;
    }
    return null;
  };
  const tabStop = disabled
    ? null
    : ([focused, range.start].find((d): d is ISODate => !!d && visible(d) && selectable(d)) ??
      firstSelectableInView());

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

  const showMonth = (month: ISODate) => setFirstMonth(startOfMonth(month));
  const canGoBack = !disabled && (!minDate || firstMonth > startOfMonth(minDate));
  const canGoForward = !disabled && (!maxDate || lastMonth < startOfMonth(maxDate));

  const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const from = (event.target as HTMLElement).dataset.date;
    if (!from || disabled) return;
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
    const to = clamp(move(), minDate, maxDate);
    if (to === from) return;
    if (to < firstMonth) showMonth(to);
    else if (to > lastVisibleDay) showMonth(addMonths(to, 1 - months));
    setFocused(to);
    moveFocus.current = true;
  };

  const summary = rangeLabel ?? formatRange(range, current) ?? placeholder;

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
    const header = (
      <div className="cai-date-picker__header">
        {index === 0 ? navButton('previous') : spacer}
        <div className="cai-date-picker__title" id={titleId} aria-live="polite">
          {formatMonth(month)}
        </div>
        {index === months - 1 ? navButton('next') : spacer}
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
          {monthGrid(month, weekStartsOn).map((week, w) => (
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

  return (
    <div
      {...props}
      ref={setRefs}
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cx(
        'cai-date-picker',
        months === 2 && 'cai-date-picker--dual',
        months === 2 && layout !== 'auto' && `cai-date-picker--${layout}`,
        className,
      )}
    >
      {months === 1 ? (
        (() => {
          const { header, grid } = renderMonth(firstMonth, 0);
          return (
            <>
              {header}
              {summaryLine}
              {grid}
            </>
          );
        })()
      ) : (
        <>
          {summaryLine}
          <div className="cai-date-picker__months">
            {visibleMonths.map((month, i) => {
              const { header, grid } = renderMonth(month, i);
              return (
                <div className="cai-date-picker__month" key={month}>
                  {header}
                  {grid}
                </div>
              );
            })}
          </div>
        </>
      )}
      {noteLine}
    </div>
  );
});
