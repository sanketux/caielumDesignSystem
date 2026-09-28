import { useSyncExternalStore } from 'react';

/** From this width a field's list opens under it; narrower, in a bottom sheet. Tablet, 744. */
const WIDE = '(min-width: 744px)';

/** Whether the screen is tablet width or wider. False on the server and in tests without matchMedia. */
export function useWide(): boolean {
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
