// Moving the highlight through a list of options with the keyboard. Shared by Listbox, which
// owns its own focus, and by Select, which keeps focus on its field and points at the list.

export interface NavigableOption {
  value: string;
  /** What typeahead matches against. */
  text: string;
  disabled?: boolean;
}

/** The first option that can be picked, from the start or the end. */
export function firstEnabled(options: NavigableOption[], fromEnd = false): string | null {
  const list = fromEnd ? [...options].reverse() : options;
  return list.find((o) => !o.disabled)?.value ?? null;
}

/**
 * The next option that can be picked, `step` places away (1 or -1). It stops at the ends
 * rather than wrapping, so holding an arrow key never jumps back to the top.
 */
export function nextEnabled(
  options: NavigableOption[],
  from: string | null,
  step: 1 | -1,
): string | null {
  const start = options.findIndex((o) => o.value === from);
  if (start === -1) return firstEnabled(options, step === -1);
  for (let i = start + step; i >= 0 && i < options.length; i += step) {
    if (!options[i]!.disabled) return options[i]!.value;
  }
  return from;
}

/**
 * The option that typeahead lands on. Typing one letter again cycles through the options that
 * start with it; typing more letters narrows to the option that starts with them.
 */
export function typeaheadMatch(
  options: NavigableOption[],
  from: string | null,
  query: string,
): string | null {
  const q = query.toLocaleLowerCase();
  if (!q) return null;
  const sameLetter = q.length > 1 && [...q].every((c) => c === q[0]);
  const search = sameLetter ? q[0]! : q;
  const start = options.findIndex((o) => o.value === from);
  // A new single letter moves on from the current option; a longer query can match it.
  const offset = search.length === 1 ? 1 : 0;
  for (let i = 0; i < options.length; i++) {
    const option = options[(start + offset + i + options.length) % options.length]!;
    if (!option.disabled && option.text.toLocaleLowerCase().startsWith(search)) {
      return option.value;
    }
  }
  return null;
}

/** Collects typed characters into a query that clears after a pause. */
export function createTypeahead(timeout = 500) {
  let query = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (key: string) => {
    if (timer) clearTimeout(timer);
    query += key;
    timer = setTimeout(() => {
      query = '';
    }, timeout);
    return query;
  };
}

/** A key that types a character, rather than a command such as an arrow. */
export const isPrintable = (event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}) =>
  event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;

/** The id an option gets inside a listbox, so a field can point at it with aria-activedescendant. */
export const optionId = (listboxId: string, index: number) => `${listboxId}-option-${index}`;
