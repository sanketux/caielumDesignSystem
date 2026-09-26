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
import { cx } from '../utils/cx';
import {
  createTypeahead,
  firstEnabled,
  isPrintable,
  nextEnabled,
  optionId,
  typeaheadMatch,
} from './navigation';
import { Option, type OptionIndicator } from './Option';

export interface ListboxOption {
  value: string;
  /** The text people see and read out. Typeahead matches it. */
  label: string;
  /** Short text after the label, such as a package count. */
  meta?: ReactNode;
  /** A Phosphor glyph before the label. Decorative. */
  icon?: ReactNode;
  disabled?: boolean;
}

/** Figma's Listbox Mode: Single (a check), Single radio, or Multi (checkboxes). */
export type ListboxMode = 'single' | 'single-radio' | 'multi';

interface SingleValueProps {
  mode?: 'single' | 'single-radio';
  /** The chosen value, when you control it. */
  value?: string | null;
  /** The value to start with, when the listbox keeps its own. */
  defaultValue?: string | null;
  onChange?: (value: string) => void;
}

interface MultiValueProps {
  mode: 'multi';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

interface BaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  options: ListboxOption[];
  /** Names the list for screen readers. Use this or `aria-labelledby`. */
  label?: string;
  'aria-labelledby'?: string;
  /** The id of the list itself. Options get `${id}-option-${index}`. */
  listId?: string;
  /** Shown when there are no options. */
  emptyMessage?: ReactNode;
  emptyHint?: ReactNode;
  /**
   * The keyboard highlight, when a field such as Select controls it. Leave it out and the list
   * keeps its own.
   */
  activeValue?: string | null;
  onActiveChange?: (value: string | null) => void;
  /**
   * False when a field keeps focus and drives the list, as Select does: the list then takes no
   * focus and ignores the keyboard, and clicks do not move focus away from the field.
   */
  focusable?: boolean;
}

export type ListboxProps = BaseProps & (SingleValueProps | MultiValueProps);

const INDICATOR: Record<ListboxMode, OptionIndicator> = {
  single: 'check',
  'single-radio': 'radio',
  multi: 'checkbox',
};

/**
 * A panel of options, for one choice or several. It stands alone, or sits under a field such as
 * Select, Combobox or the destination search.
 */
export const Listbox = forwardRef<HTMLDivElement, ListboxProps>(function Listbox(props, ref) {
  const {
    options,
    mode = 'single',
    value,
    defaultValue,
    onChange,
    label,
    'aria-labelledby': labelledBy,
    listId,
    emptyMessage = 'No matches',
    emptyHint,
    activeValue,
    onActiveChange,
    focusable = true,
    className,
    ...rest
  } = props;
  const autoId = `cai-listbox-${useId().replace(/:/g, '')}`;
  const id = listId ?? autoId;
  const multi = mode === 'multi';

  const toArray = (v: string | string[] | null | undefined) =>
    v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];
  const [internal, setInternal] = useState<string[]>(() => toArray(defaultValue));
  const selected = value !== undefined ? toArray(value) : internal;

  const [ownActive, setOwnActive] = useState<string | null>(null);
  const active = activeValue !== undefined ? activeValue : ownActive;
  const setActive = (next: string | null) => {
    if (activeValue === undefined) setOwnActive(next);
    onActiveChange?.(next);
  };

  const listRef = useRef<HTMLUListElement | null>(null);
  const typeahead = useRef(createTypeahead());
  const navigable = options.map((o) => ({ value: o.value, text: o.label, disabled: o.disabled }));
  const indexOf = (v: string | null) => options.findIndex((o) => o.value === v);
  const activeIndex = indexOf(active);

  // Keep the highlighted row in view, scrolling only the list, never the page.
  useEffect(() => {
    const list = listRef.current;
    const row = activeIndex >= 0 ? (list?.children[activeIndex] as HTMLElement | undefined) : null;
    if (!list || !row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
    }
  }, [activeIndex]);

  const choose = (v: string) => {
    const option = options[indexOf(v)];
    if (!option || option.disabled) return;
    if (multi) {
      const next = selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v];
      if (value === undefined) setInternal(next);
      (onChange as MultiValueProps['onChange'])?.(next);
    } else {
      if (value === undefined) setInternal([v]);
      (onChange as SingleValueProps['onChange'])?.(v);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (!focusable) return;
    let next: string | null | undefined;
    if (event.key === 'ArrowDown') next = nextEnabled(navigable, active, 1);
    else if (event.key === 'ArrowUp') next = nextEnabled(navigable, active, -1);
    else if (event.key === 'Home') next = firstEnabled(navigable);
    else if (event.key === 'End') next = firstEnabled(navigable, true);
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (active) choose(active);
      return;
    } else if (isPrintable(event)) {
      next = typeaheadMatch(navigable, active, typeahead.current(event.key));
      if (!next) return;
    } else return;
    event.preventDefault();
    setActive(next);
  };

  // On focus, highlight the chosen option, else the first that can be picked.
  const onFocus = () => {
    if (active && indexOf(active) >= 0) return;
    const first = selected.find((v) => indexOf(v) >= 0 && !options[indexOf(v)]!.disabled);
    setActive(first ?? firstEnabled(navigable));
  };

  const empty = options.length === 0;

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('cai-listbox', empty && 'cai-listbox--empty', className)}
    >
      {empty ? (
        <div className="cai-listbox__empty" role="status">
          <p className="cai-listbox__empty-message">{emptyMessage}</p>
          {emptyHint && <p className="cai-listbox__empty-hint">{emptyHint}</p>}
        </div>
      ) : (
        <ul
          ref={listRef}
          id={id}
          role="listbox"
          className="cai-listbox__list"
          aria-label={label}
          aria-labelledby={labelledBy}
          aria-multiselectable={multi || undefined}
          aria-activedescendant={
            focusable && activeIndex >= 0 ? optionId(id, activeIndex) : undefined
          }
          tabIndex={focusable ? 0 : -1}
          onKeyDown={onKeyDown}
          onFocus={focusable ? onFocus : undefined}
          onBlur={focusable && activeValue === undefined ? () => setOwnActive(null) : undefined}
        >
          {options.map((option, index) => (
            <Option
              key={option.value}
              id={optionId(id, index)}
              indicator={INDICATOR[mode]}
              selected={selected.includes(option.value)}
              active={option.value === active}
              disabled={option.disabled}
              icon={option.icon}
              meta={option.meta}
              // A field that drives the list keeps focus while its options are clicked.
              onMouseDown={focusable ? undefined : (e) => e.preventDefault()}
              onMouseMove={() => {
                if (!option.disabled && option.value !== active) setActive(option.value);
              }}
              onClick={() => choose(option.value)}
            >
              {option.label}
            </Option>
          ))}
        </ul>
      )}
    </div>
  );
});
