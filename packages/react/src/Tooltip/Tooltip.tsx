import {
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../utils/cx';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** A short clarification, a few words long. Never anything essential: touch screens never show it. */
  label: ReactNode;
  /** The side of the trigger it sits on. It never flips, so pick one with room. */
  placement?: TooltipPlacement;
  /** The trigger: one focusable element, such as a Button or IconButton. It is described by the tooltip. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
}

/**
 * A short clarification of the control it wraps, shown on hover after a short delay and at once on
 * keyboard focus. Escape hides it. The ref points to the anchor that wraps the trigger and the
 * tooltip.
 */
export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(
  {
    label,
    placement = 'top',
    children,
    className,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const active = hovered || focused;

  // Escape works wherever focus is, as long as the tooltip may be showing.
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDismissed(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);

  const trigger = isValidElement(children)
    ? cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
      })
    : children;

  return (
    <span
      {...props}
      ref={ref}
      className={cx('cai-tooltip-anchor', dismissed && 'cai-tooltip-anchor--dismissed', className)}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        // Leaving, like moving focus, ends a dismissal.
        setHovered(false);
        setDismissed(false);
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        setDismissed(false);
        onBlur?.(event);
      }}
    >
      {trigger}
      <span
        className={cx('cai-tooltip', placement !== 'top' && `cai-tooltip--${placement}`)}
        id={id}
        role="tooltip"
      >
        {label}
      </span>
    </span>
  );
});
