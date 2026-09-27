import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { BottomSheet } from '../BottomSheet';
import { CaielumIcons } from '../CaielumIcons';
import { CaretDown, CaretUp } from '../CaielumIcons/glyphs';
import { Listbox, type ListboxOption } from '../Listbox';
import {
  createTypeahead,
  firstEnabled,
  isPrintable,
  nextEnabled,
  optionId,
  typeaheadMatch,
} from '../Listbox/navigation';
import { cx } from '../utils/cx';

/** Figma's Label position: above the field, or inside it. */
export type SelectLabelPosition = 'above' | 'inset';

export interface SelectProps {
  /** Names the field, and titles the bottom sheet on phones. Always set it. */
  label: ReactNode;
  /** Above the field, or inside it, which makes the field 52 tall. */
  labelPosition?: SelectLabelPosition;
  /** Keeps an Above label for screen readers but hides it on screen. */
  hideLabel?: boolean;
  /** The choices, as for Listbox. Disabled ones show but cannot be picked. */
  options: ListboxOption[];
  /** The chosen value, when you control it. */
  value?: string | null;
  /** The value to start with, when the select keeps its own. */
  defaultValue?: string | null;
  /** Called with the new value when a different option is picked. */
  onChange?: (value: string) => void;
  /** Shown until something is picked. */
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
  /** Submits the value with a form, through a hidden input. */
  name?: string;
  /** The field's id. The label, list and message ids start with it. */
  id?: string;
  /** Classes for the wrapper. */
  className?: string;
  /** Shown in the list when there are no options. */
  emptyMessage?: ReactNode;
}

/** From this width the list opens under the field; narrower, in a bottom sheet. */
const WIDE = '(min-width: 744px)';
/** The space between the field and the list. */
const GAP = 4;
/** PageUp and PageDown move this many options. */
const PAGE = 10;
/** Longer lists open in a Tall sheet, which scrolls; shorter ones in a Compact one, which hugs. */
const TALL_FROM = 8;

function useWide(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {};
      const query = window.matchMedia(WIDE);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => typeof window !== 'undefined' && !!window.matchMedia?.(WIDE).matches,
    () => false,
  );
}

/**
 * A pick-only field for one choice. From tablet width the list opens under the field and focus
 * stays on the field; on phones it opens in a bottom sheet. The ref points to the field.
 * If people should be able to type, use a Combobox instead.
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    label,
    labelPosition = 'above',
    hideLabel = false,
    options,
    value,
    defaultValue = null,
    onChange,
    placeholder = 'Select',
    helperText,
    error,
    showMessage = true,
    required = false,
    disabled = false,
    name,
    id: idProp,
    className,
    emptyMessage = 'No options',
  },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? `cai-select-${autoId.replace(/:/g, '')}`;
  const labelId = `${id}-label`;
  const listId = `${id}-listbox`;
  const messageId = `${id}-message`;
  const sheetId = `${id}-sheet`;

  const [internal, setInternal] = useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : internal;
  const chosen = options.find((o) => o.value === selected) ?? null;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const wide = useWide();

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement, []);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const sheetListRef = useRef<HTMLElement | null>(null);
  const typeahead = useRef(createTypeahead());

  const navigable = options.map((o) => ({ value: o.value, text: o.label, disabled: o.disabled }));
  const indexOf = (v: string | null) => options.findIndex((o) => o.value === v);
  const activeIndex = indexOf(active);
  const invalid = error !== undefined && error !== null && error !== false;
  const message = invalid ? error : helperText;
  const hasMessage = message !== undefined && message !== null && message !== false;

  const openList = (highlight?: string | null) => {
    if (disabled) return;
    setActive(
      highlight !== undefined
        ? highlight
        : chosen && !chosen.disabled
          ? chosen.value
          : firstEnabled(navigable),
    );
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setActive(null);
  };

  const commit = (v: string) => {
    const option = options[indexOf(v)];
    if (!option || option.disabled) return;
    if (value === undefined) setInternal(v);
    if (v !== selected) onChange?.(v);
    close();
  };

  const move = (from: string | null, step: 1 | -1, times: number) => {
    let next = from;
    for (let i = 0; i < times; i++) next = nextEnabled(navigable, next, step);
    return next;
  };

  // The select-only combobox pattern. On phones the list is a sheet with its own keyboard, so
  // the field only opens it.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const opens = ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key);
    if (!wide || !open) {
      if (opens) {
        event.preventDefault();
        openList();
      } else if (wide && (event.key === 'Home' || event.key === 'End')) {
        event.preventDefault();
        openList(firstEnabled(navigable, event.key === 'End'));
      } else if (wide && isPrintable(event)) {
        const match = typeaheadMatch(navigable, selected, typeahead.current(event.key));
        if (match) openList(match);
      }
      return;
    }
    let next: string | null;
    switch (event.key) {
      case 'ArrowDown':
        next = nextEnabled(navigable, active, 1);
        break;
      case 'ArrowUp':
        if (event.altKey) {
          event.preventDefault();
          if (active) commit(active);
          else close();
          return;
        }
        next = nextEnabled(navigable, active, -1);
        break;
      case 'Home':
        next = firstEnabled(navigable);
        break;
      case 'End':
        next = firstEnabled(navigable, true);
        break;
      case 'PageDown':
        next = move(active, 1, PAGE);
        break;
      case 'PageUp':
        next = move(active, -1, PAGE);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (active) commit(active);
        else close();
        return;
      case 'Escape':
        // Closes the list only, not a dialog the select sits in.
        event.preventDefault();
        event.stopPropagation();
        close();
        return;
      case 'Tab':
        // Tab keeps the highlighted option and moves on, as a native select does.
        if (active) commit(active);
        else close();
        return;
      default:
        if (!isPrintable(event)) return;
        next = typeaheadMatch(navigable, active, typeahead.current(event.key));
        if (!next) return;
    }
    event.preventDefault();
    setActive(next);
  };

  const onBlur = (event: FocusEvent<HTMLButtonElement>) => {
    if (!wide || !open) return;
    if (popoverRef.current?.contains(event.relatedTarget as Node | null)) return;
    close();
  };

  // The list under the field: shown in the top layer, placed below the field, or above it when
  // there is more room there, and kept in place while the page scrolls.
  useEffect(() => {
    const popover = popoverRef.current;
    const trigger = triggerRef.current;
    if (!wide || !open || !popover || !trigger) return;
    popover.showPopover?.();
    const place = () => {
      const rect = trigger.getBoundingClientRect();
      const height = popover.offsetHeight;
      const below = window.innerHeight - rect.bottom - GAP;
      const above = rect.top - GAP;
      const up = height > below && above > below;
      popover.style.left = `${rect.left}px`;
      popover.style.width = `${rect.width}px`;
      popover.style.top = `${up ? rect.top - GAP - height : rect.bottom + GAP}px`;
    };
    place();
    // Show the highlighted option, now that the list has a size.
    const list = popover.querySelector<HTMLElement>('.cai-listbox__list');
    const row = popover.querySelector<HTMLElement>('.cai-option--active');
    if (list && row && row.offsetTop + row.offsetHeight > list.clientHeight) {
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
    }
    // A press anywhere else closes the list without changing the value. Presses inside it do
    // not take focus from the field.
    const onOutside = (event: Event) => {
      const target = event.target as Node;
      if (!trigger.contains(target) && !popover.contains(target)) {
        setOpen(false);
        setActive(null);
      }
    };
    const keepFocus = (event: Event) => event.preventDefault();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('pointerdown', onOutside, true);
    popover.addEventListener('mousedown', keepFocus);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('pointerdown', onOutside, true);
      popover.removeEventListener('mousedown', keepFocus);
      try {
        popover.hidePopover?.();
      } catch {
        // Already hidden.
      }
    };
  }, [open, wide]);

  // In the sheet, the content scrolls rather than the list, so keep the highlighted row in view.
  const revealInSheet = (v: string | null) => {
    const index = indexOf(v);
    const row = index >= 0 ? document.getElementById(optionId(listId, index)) : null;
    const body = row?.closest<HTMLElement>('.cai-bottom-sheet__body');
    if (!row || !body) return;
    const top = row.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
    if (top < body.scrollTop) body.scrollTop = top;
    else if (top + row.offsetHeight > body.scrollTop + body.clientHeight) {
      body.scrollTop = top + row.offsetHeight - body.clientHeight;
    }
  };

  const inset = labelPosition === 'inset';
  const labelContent = (
    <>
      {label}
      {required && !inset && (
        <span className="cai-input-field__required" aria-hidden="true">
          *
        </span>
      )}
    </>
  );

  return (
    <div className={cx('cai-input-field', 'cai-select', inset && 'cai-select--inset', className)}>
      {!inset && (
        <label
          className={cx('cai-input-field__label', hideLabel && 'cai-input-field__label--hidden')}
          htmlFor={id}
          id={labelId}
        >
          {labelContent}
        </label>
      )}
      <div className="cai-select__control">
        {inset && (
          <label className="cai-select__inset-label" htmlFor={id} id={labelId}>
            {labelContent}
          </label>
        )}
        <button
          ref={triggerRef}
          type="button"
          id={id}
          className="cai-select__field"
          role="combobox"
          aria-haspopup={wide ? 'listbox' : 'dialog'}
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={labelId}
          aria-describedby={hasMessage ? messageId : undefined}
          aria-activedescendant={
            wide && open && activeIndex >= 0 ? optionId(listId, activeIndex) : undefined
          }
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          disabled={disabled}
          onClick={() => (open ? wide && close() : openList())}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
        >
          <span className={cx('cai-select__value', !chosen && 'cai-select__value--placeholder')}>
            {chosen ? chosen.label : placeholder}
          </span>
        </button>
        <CaielumIcons
          size="sm"
          glyph={open ? <CaretUp /> : <CaretDown />}
          className="cai-select__caret"
        />
        {name !== undefined && <input type="hidden" name={name} value={selected ?? ''} />}
      </div>
      {(showMessage || hasMessage) && (
        <p className="cai-input-field__message" id={messageId}>
          {hasMessage ? message : null}
        </p>
      )}
      {wide ? (
        <div ref={popoverRef} className="cai-select__popover" popover="manual">
          <Listbox
            listId={listId}
            options={options}
            value={selected}
            onChange={commit}
            aria-labelledby={labelId}
            focusable={false}
            activeValue={active}
            onActiveChange={setActive}
            emptyMessage={emptyMessage}
          />
        </div>
      ) : (
        <BottomSheet
          id={sheetId}
          className="cai-select__sheet"
          open={open}
          onClose={close}
          title={label}
          size={options.length > TALL_FROM ? 'tall' : 'compact'}
          initialFocus={sheetListRef}
        >
          <Listbox
            ref={(el) => {
              sheetListRef.current = el?.querySelector<HTMLElement>('[role="listbox"]') ?? null;
            }}
            listId={listId}
            options={options}
            value={selected}
            onChange={commit}
            aria-labelledby={`${sheetId}-title`}
            onActiveChange={revealInSheet}
            emptyMessage={emptyMessage}
          />
        </BottomSheet>
      )}
    </div>
  );
});
