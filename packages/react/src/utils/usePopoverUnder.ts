import { useEffect, useRef, type RefObject } from 'react';

/** The space between a field and its list. */
const GAP = 4;

/**
 * Shows a popover under a field while `open`: in the top layer, as wide as the field, below it or
 * above it when there is more room there, and kept in place while the page scrolls. A press
 * anywhere else calls `onOutside`; presses inside the popover do not take focus from the field.
 */
export function usePopoverUnder(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
  onOutside: () => void,
) {
  // The latest onOutside, so a new function each render does not place the list again.
  const outsideRef = useRef(onOutside);
  useEffect(() => {
    outsideRef.current = onOutside;
  });

  useEffect(() => {
    const popover = popoverRef.current;
    const anchor = anchorRef.current;
    if (!open || !popover || !anchor) return;
    popover.showPopover?.();
    const place = () => {
      const rect = anchor.getBoundingClientRect();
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
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!anchor.contains(target) && !popover.contains(target)) outsideRef.current();
    };
    const keepFocus = (event: Event) => event.preventDefault();
    // A list that grows or shrinks as people type is placed again.
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    resize?.observe(popover);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('pointerdown', outside, true);
    popover.addEventListener('mousedown', keepFocus);
    return () => {
      resize?.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('pointerdown', outside, true);
      popover.removeEventListener('mousedown', keepFocus);
      try {
        popover.hidePopover?.();
      } catch {
        // Already hidden.
      }
    };
  }, [open, anchorRef, popoverRef]);
}
