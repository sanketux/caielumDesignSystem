import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export type CaielumIconsSize = 'xs' | 'sm' | 'md' | 'lg';

export interface CaielumIconsProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The glyph: a Phosphor icon, regular weight, such as `<ArrowRight />`. */
  glyph: ReactNode;
  /** Box / glyph in pixels: xs 16 / 12, sm 20 / 16, md 24 / 20, lg 32 / 24. */
  size?: CaielumIconsSize;
  /**
   * Names the icon when it carries meaning on its own. Leave it out for decorative icons,
   * such as one beside a text label: they are hidden from assistive technology.
   */
  label?: string;
}

/** The wrapper every icon sits in. It sets the size and passes the text colour through. */
export const CaielumIcons = forwardRef<HTMLSpanElement, CaielumIconsProps>(function CaielumIcons(
  { glyph, size = 'xs', label, className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx('cai-icon', size !== 'xs' && `cai-icon--${size}`, className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      {glyph}
    </span>
  );
});
