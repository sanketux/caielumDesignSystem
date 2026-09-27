import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export interface ScrimProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'hidden'> {
  /** Showing. It stays in the page while closed, hidden, so it can fade out. */
  open?: boolean;
  /** Called when the scrim is clicked, to close the surface in front of it. */
  onDismiss?: () => void;
}

/**
 * The dimmed layer behind a modal surface that cannot be a <dialog>. Dialog and BottomSheet
 * draw their own. Hidden from screen readers; the surface in front manages focus. The ref points
 * to the scrim.
 */
export const Scrim = forwardRef<HTMLDivElement, ScrimProps>(function Scrim(
  { open = true, onDismiss, onClick, className, ...props },
  ref,
) {
  return (
    <div
      aria-hidden="true"
      {...props}
      ref={ref}
      className={cx('cai-scrim', className)}
      hidden={!open || undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onDismiss?.();
      }}
    />
  );
});
