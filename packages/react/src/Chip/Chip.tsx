import { forwardRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { cx } from '../utils/cx';

export interface ChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-pressed' | 'children'
> {
  /** Whether it is on, when you control it. Pair with onSelectedChange. */
  selected?: boolean;
  /** Whether it starts on, when the chip keeps its own. */
  defaultSelected?: boolean;
  /** Called with the new value when it is tapped. */
  onSelectedChange?: (selected: boolean) => void;
  /** A leading glyph, such as `<MapPin />`. Decorative: the label names the chip. */
  icon?: ReactNode;
  /** The label. */
  children: ReactNode;
}

/**
 * A token people tap to turn on and off, such as a filter. It is a toggle button, so screen
 * readers hear it as pressed or not. If it cannot be tapped, it is a Badge. The ref points to the
 * button.
 */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  {
    selected,
    defaultSelected = false,
    onSelectedChange,
    icon,
    children,
    className,
    type = 'button',
    onClick,
    ...props
  },
  ref,
) {
  const [own, setOwn] = useState(defaultSelected);
  const controlled = selected !== undefined;
  const on = controlled ? selected : own;

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={cx('cai-chip', className)}
      aria-pressed={on}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (!controlled) setOwn(!on);
        onSelectedChange?.(!on);
      }}
    >
      {icon && <CaielumIcons glyph={icon} className="cai-chip__icon" />}
      <span className="cai-chip__label">{children}</span>
    </button>
  );
});
