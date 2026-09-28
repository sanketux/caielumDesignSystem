import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { BottomSheet } from '../BottomSheet';
import { Button } from '../Button';
import { CaielumIcons } from '../CaielumIcons';
import { CaretDown, CaretUp, MagnifyingGlass, X } from '../CaielumIcons/glyphs';
import { Chip } from '../Chip';
import { InputField } from '../InputField';
import { Listbox, type ListboxOption } from '../Listbox';
import { firstEnabled, nextEnabled, optionId, type NavigableOption } from '../Listbox/navigation';
import { cx } from '../utils/cx';
import { usePopoverUnder } from '../utils/usePopoverUnder';
import { useWide } from '../utils/useWide';

interface ComboboxBaseProps {
  /** Names the field, and titles the bottom sheet on phones. Always set it. */
  label: ReactNode;
  /** Keeps the label for screen readers but hides it on screen. */
  hideLabel?: boolean;
  /** The choices, as for Listbox. A `meta` such as a package count shows after the label. */
  options: ListboxOption[];
  /** Shown in the empty field. */
  placeholder?: string;
  /** Help that stays under the field. */
  helperText?: ReactNode;
  /** Puts the field in its error state and replaces the helper text. Say how to fix it. */
  error?: ReactNode;
  /** Keeps the message line even when it is empty, so the form does not jump on an error. */
  showMessage?: boolean;
  /** Marks the label and tells screen readers a choice is needed. */
  required?: boolean;
  disabled?: boolean;
  /** Submits the value with a form, through hidden inputs: one for each choice. */
  name?: string;
  /** The field's id. The label, list and message ids start with it. */
  id?: string;
  /** Classes for the wrapper. */
  className?: string;
  /**
   * Which options match what is typed. By default an option matches when its label contains the
   * text, ignoring case and accents. Pass false when you filter yourself, such as on a server.
   */
  filter?: ((option: ListboxOption, query: string) => boolean) | false;
  /** Called with the text as people type, to fetch options for it. */
  onInputChange?: (text: string) => void;
  /** Options are being fetched. With none to show yet, the list says `loadingMessage`. */
  loading?: boolean;
  loadingMessage?: ReactNode;
  /** Shown in the list when nothing matches. */
  emptyMessage?: ReactNode;
  /** A line under `emptyMessage`, such as what else to try. */
  emptyHint?: ReactNode;
  /** A Phosphor glyph before the text, such as `<MapPin />`. Decorative. */
  leadingIcon?: ReactNode;
  /** Names the search field in the bottom sheet on phones. */
  searchLabel?: string;
  /** Names the button that clears the field. */
  clearLabel?: string;
}

interface SingleProps {
  multiple?: false;
  /** The chosen value, when you control it. With `allowCustomValue`, it may be typed text. */
  value?: string | null;
  /** The value to start with, when the combobox keeps its own. */
  defaultValue?: string | null;
  /** Called with the new value, or null when the field is cleared. */
  onChange?: (value: string | null) => void;
  /**
   * Accepts text that matches no option: it becomes the value when people leave the field or
   * pick "Use …" in the list. Without it, only an option can be chosen, and anything else typed
   * goes back to the choice when they leave.
   */
  allowCustomValue?: boolean;
  doneLabel?: never;
}

interface MultipleProps {
  /** Lets people choose several options. They show as Chips under the field. */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  allowCustomValue?: never;
  /** The bottom sheet's button that closes it on phones. */
  doneLabel?: string;
}

export type ComboboxProps = ComboboxBaseProps & (SingleProps | MultipleProps);

/** PageUp and PageDown move this many options. */
const PAGE = 10;
/** Waits this long after the last key before saying how many options match. */
const ANNOUNCE_AFTER = 500;
/** The value of the "Use …" option that accepts typed text. */
const CUSTOM = '\u0000cai-custom';

/** Lower case, without accents, so "kashmir" finds "Kashmīr". */
const normalise = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

const contains = (option: ListboxOption, query: string) =>
  normalise(option.label).includes(normalise(query));

/**
 * A field people type in to find a choice in a list, for one choice or several. From tablet width
 * the list opens under the field and filters as people type; on phones the field opens a bottom
 * sheet with its own search field. The ref points to the input, or to the button on phones.
 * For a short list with nothing to search, use a Select.
 */
export const Combobox = forwardRef<HTMLElement, ComboboxProps>(function Combobox(props, ref) {
  const {
    label,
    hideLabel = false,
    options,
    placeholder,
    helperText,
    error,
    showMessage = true,
    required = false,
    disabled = false,
    name,
    id: idProp,
    className,
    filter,
    onInputChange,
    loading = false,
    loadingMessage = 'Searching…',
    emptyMessage = 'No matches',
    emptyHint,
    leadingIcon,
    searchLabel = 'Search',
    clearLabel = 'Clear',
  } = props;
  const multiple = props.multiple === true;
  const allowCustom = !multiple && props.allowCustomValue === true;
  const doneLabel = (multiple && props.doneLabel) || 'Done';

  const autoId = useId();
  const id = idProp ?? `cai-combobox-${autoId.replace(/:/g, '')}`;
  const labelId = `${id}-label`;
  const listId = `${id}-listbox`;
  const messageId = `${id}-message`;
  const sheetId = `${id}-sheet`;
  const searchId = `${id}-search`;

  // The choices, as a list for one or several.
  const toArray = (v: string | string[] | null | undefined) =>
    v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];
  const [internal, setInternal] = useState<string[]>(() => toArray(props.defaultValue));
  const selected = props.value !== undefined ? toArray(props.value) : internal;
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;

  // What is typed, while someone is typing. Null shows the choice, and the whole list.
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const wide = useWide();

  const inputRef = useRef<HTMLInputElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const controlRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  useImperativeHandle(ref, () => (wide ? inputRef.current : buttonRef.current) as HTMLElement, [
    wide,
  ]);

  const query = draft ?? '';
  const matchesFor = (text: string): ListboxOption[] => {
    const found =
      filter === false || !text.trim()
        ? options
        : options.filter((o) => (filter ?? contains)(o, text));
    const exact = options.some((o) => normalise(o.label) === normalise(text));
    return allowCustom && text.trim() && !exact
      ? [...found, { value: CUSTOM, label: `Use “${text.trim()}”` }]
      : found;
  };
  const shown = matchesFor(query);
  const navigableFor = (list: ListboxOption[]): NavigableOption[] =>
    list.map((o) => ({ value: o.value, text: o.label, disabled: o.disabled }));
  const navigable = navigableFor(shown);
  const activeIndex = shown.findIndex((o) => o.value === active);

  const invalid = error !== undefined && error !== null && error !== false;
  const message = invalid ? error : helperText;
  const hasMessage = message !== undefined && message !== null && message !== false;

  const setValue = (next: string[]) => {
    if (props.value === undefined) setInternal(next);
    if (multiple) {
      (props.onChange as MultipleProps['onChange'])?.(next);
    } else if ((next[0] ?? null) !== (selected[0] ?? null)) {
      (props.onChange as SingleProps['onChange'])?.(next[0] ?? null);
    }
  };

  /** The option to highlight in a list: a choice in it, else the first that can be picked. */
  const startAt = (list: ListboxOption[]) => {
    const chosen = list.find((o) => selected.includes(o.value) && !o.disabled);
    return chosen?.value ?? firstEnabled(navigableFor(list));
  };

  const openList = (highlight?: string | null) => {
    if (disabled) return;
    setActive(highlight !== undefined ? highlight : startAt(shown));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setActive(null);
  };

  // What is typed becomes the choice, or goes back to it, when someone leaves the field.
  const settle = () => {
    if (draft === null) return;
    const text = draft.trim();
    setDraft(null);
    if (multiple) return;
    if (!text) {
      if (selected.length) setValue([]);
      return;
    }
    const exact = options.find((o) => !o.disabled && normalise(o.label) === normalise(text));
    if (exact) setValue([exact.value]);
    else if (allowCustom) setValue([text]);
  };

  const choose = (v: string, keepQuery = false) => {
    if (v === CUSTOM) {
      setValue([query.trim()]);
      setDraft(null);
      close();
      return;
    }
    const option = options.find((o) => o.value === v);
    if (!option || option.disabled) return;
    if (!multiple) {
      setValue([v]);
      setDraft(null);
      close();
      return;
    }
    setValue(selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v]);
    if (!keepQuery) setDraft(null);
    setActive(v);
  };

  const remove = (v: string) => {
    setValue(selected.filter((s) => s !== v));
    (wide ? inputRef : buttonRef).current?.focus();
  };

  const clear = () => {
    setValue([]);
    setDraft(null);
    onInputChange?.('');
    close();
    (wide ? inputRef : buttonRef).current?.focus();
  };

  const type = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setDraft(text);
    onInputChange?.(text);
    if (disabled) return;
    setActive(firstEnabled(navigableFor(matchesFor(text))));
    setOpen(true);
  };

  const move = (step: 1 | -1, times = 1) => {
    let next = active;
    for (let i = 0; i < times; i++) next = nextEnabled(navigable, next, step);
    setActive(next);
  };

  // The list keys, shared by the field and the search field in the sheet.
  const listKeys = (event: KeyboardEvent<HTMLInputElement>, inSheet: boolean) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openList(event.altKey ? null : undefined);
        else move(1);
        return true;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openList(firstEnabled(navigable, true));
        else move(-1);
        return true;
      case 'PageDown':
      case 'PageUp':
        if (!open) return false;
        event.preventDefault();
        move(event.key === 'PageDown' ? 1 : -1, PAGE);
        return true;
      case 'Enter':
        if (!open) return false;
        event.preventDefault();
        if (active) choose(active, inSheet);
        else if (!inSheet) close();
        return true;
      default:
        return false;
    }
  };

  const onFieldKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (listKeys(event, false)) return;
    if (event.key === 'Escape') {
      // Closes the list first, then clears the field. Not a dialog the field sits in.
      if (open) {
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (draft || (!multiple && selected.length)) {
        event.preventDefault();
        event.stopPropagation();
        clear();
      }
    } else if (event.key === 'Tab') {
      close();
    } else if (event.key === 'Backspace' && multiple && !query && selected.length) {
      setValue(selected.slice(0, -1));
    }
  };

  const onFieldBlur = (event: FocusEvent<HTMLInputElement>) => {
    if (popoverRef.current?.contains(event.relatedTarget as Node | null)) return;
    close();
    settle();
  };

  usePopoverUnder(wide && open, controlRef, popoverRef, close);

  // Says how many options match, once typing pauses. No matches is said by the list itself.
  const matchCount = shown.filter((o) => o.value !== CUSTOM).length;
  const typing = open && !!draft?.trim() && !loading;
  useEffect(() => {
    const words =
      !typing || matchCount === 0 ? '' : matchCount === 1 ? '1 option' : `${matchCount} options`;
    const timer = setTimeout(() => setStatus(words), words ? ANNOUNCE_AFTER : 0);
    return () => clearTimeout(timer);
  }, [typing, matchCount, draft]);

  // In the sheet the body scrolls, under the search field, so keep the highlighted row in view.
  useEffect(() => {
    if (wide || !open || activeIndex < 0) return;
    const row = document.getElementById(optionId(listId, activeIndex));
    const body = row?.closest<HTMLElement>('.cai-bottom-sheet__body');
    const search = body?.querySelector<HTMLElement>('.cai-combobox__search');
    if (!row || !body) return;
    const top = row.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
    const covered = search?.offsetHeight ?? 0;
    if (top - covered < body.scrollTop) body.scrollTop = top - covered;
    else if (top + row.offsetHeight > body.scrollTop + body.clientHeight) {
      body.scrollTop = top + row.offsetHeight - body.clientHeight;
    }
  }, [wide, open, activeIndex, listId]);

  const shownText =
    draft ?? (multiple ? '' : selected[0] !== undefined ? labelOf(selected[0]) : '');
  const canClear = !disabled && (!!draft || (!multiple && selected.length > 0));
  const listEmpty = loading && shown.length === 0 ? loadingMessage : emptyMessage;

  // Listbox reports the new value; this field decides what a press means, as it does for keys.
  const listValue = multiple
    ? {
        mode: 'multi' as const,
        value: selected,
        onChange: (next: string[]) => {
          const pressed =
            next.find((v) => !selected.includes(v)) ?? selected.find((v) => !next.includes(v));
          if (pressed) choose(pressed, !wide);
        },
      }
    : {
        mode: 'single' as const,
        value: selected[0] ?? null,
        onChange: (v: string) => choose(v),
      };

  const list = (inSheet: boolean) => (
    <Listbox
      {...listValue}
      listId={listId}
      options={shown}
      aria-labelledby={inSheet ? `${sheetId}-title` : labelId}
      focusable={false}
      activeValue={active}
      onActiveChange={setActive}
      emptyMessage={listEmpty}
      emptyHint={loading ? undefined : emptyHint}
    />
  );

  const caret = (
    <CaielumIcons
      size="sm"
      glyph={open && wide ? <CaretUp /> : <CaretDown />}
      className="cai-combobox__caret"
    />
  );

  return (
    <div className={cx('cai-input-field', 'cai-combobox', className)}>
      <label
        className={cx('cai-input-field__label', hideLabel && 'cai-input-field__label--hidden')}
        htmlFor={id}
        id={labelId}
      >
        {label}
        {required && (
          <span className="cai-input-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div ref={controlRef} className="cai-input-field__control cai-combobox__control">
        {leadingIcon && (
          <CaielumIcons size="sm" glyph={leadingIcon} className="cai-input-field__icon" />
        )}
        {wide ? (
          <input
            ref={inputRef}
            id={id}
            type="text"
            className="cai-input-field__input"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={shown.length ? listId : undefined}
            aria-activedescendant={
              open && activeIndex >= 0 ? optionId(listId, activeIndex) : undefined
            }
            aria-describedby={hasMessage ? messageId : undefined}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder={placeholder}
            disabled={disabled}
            value={shownText}
            onChange={type}
            onKeyDown={onFieldKeyDown}
            onBlur={onFieldBlur}
            // A chosen label is selected when the field is entered, so typing starts a new search.
            onFocus={(event) => {
              if (!multiple && draft === null && selected.length) event.target.select();
            }}
            onClick={(event) => {
              if (!multiple && draft === null && selected.length) event.currentTarget.select();
              if (!open) openList();
            }}
          />
        ) : (
          <button
            ref={buttonRef}
            type="button"
            id={id}
            className={cx(
              'cai-combobox__button',
              !shownText && 'cai-combobox__button--placeholder',
            )}
            role="combobox"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={sheetId}
            aria-labelledby={labelId}
            aria-describedby={hasMessage ? messageId : undefined}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            disabled={disabled}
            onClick={() => {
              setDraft('');
              openList(startAt(matchesFor('')));
            }}
          >
            {shownText || placeholder}
          </button>
        )}
        {canClear && (
          <button
            type="button"
            className="cai-combobox__clear"
            aria-label={clearLabel}
            // Escape clears from the keyboard, so Tab goes on to the next field. A press keeps
            // focus in the field.
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={clear}
          >
            <CaielumIcons size="sm" glyph={<X />} />
          </button>
        )}
        {caret}
        {name !== undefined &&
          (selected.length ? selected : ['']).map((v) => (
            <input key={v} type="hidden" name={name} value={v} />
          ))}
      </div>
      {multiple && selected.length > 0 && (
        <ul className="cai-combobox__chips" aria-labelledby={labelId}>
          {selected.map((v) => (
            <li key={v}>
              <Chip selected disabled={disabled} onSelectedChange={() => remove(v)}>
                {labelOf(v)}
                <CaielumIcons size="xs" glyph={<X />} className="cai-combobox__remove" />
              </Chip>
            </li>
          ))}
        </ul>
      )}
      {(showMessage || hasMessage) && (
        <p className="cai-input-field__message" id={messageId}>
          {hasMessage ? message : null}
        </p>
      )}
      <p className="cai-combobox__status" role="status">
        {status}
      </p>
      {wide ? (
        <div ref={popoverRef} className="cai-combobox__popover" popover="manual">
          {list(false)}
        </div>
      ) : (
        <BottomSheet
          id={sheetId}
          className="cai-combobox__sheet"
          open={open}
          onClose={() => {
            close();
            setDraft(null);
          }}
          title={label}
          size="tall"
          initialFocus={searchRef}
          footer={
            multiple ? (
              <Button
                className="cai-combobox__done"
                onClick={() => {
                  close();
                  setDraft(null);
                }}
              >
                {doneLabel}
              </Button>
            ) : undefined
          }
        >
          <div className="cai-combobox__search">
            <InputField
              ref={searchRef}
              id={searchId}
              label={searchLabel}
              hideLabel
              showMessage={false}
              leadingIcon={<MagnifyingGlass />}
              type="text"
              enterKeyHint="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={shown.length ? listId : undefined}
              aria-activedescendant={activeIndex >= 0 ? optionId(listId, activeIndex) : undefined}
              autoComplete="off"
              spellCheck={false}
              placeholder={placeholder}
              value={query}
              onChange={type}
              onKeyDown={(event) => listKeys(event, true)}
            />
          </div>
          {list(true)}
        </BottomSheet>
      )}
    </div>
  );
});
