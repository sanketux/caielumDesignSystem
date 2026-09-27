import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { cx } from '../utils/cx';

export type BadgeIntent = 'neutral' | 'info' | 'positive' | 'notice' | 'promotional';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** The tint. Promotional is the only filled one. */
  intent?: BadgeIntent;
  /** A leading glyph, such as `<Star />`. Decorative: the label carries the meaning. */
  icon?: ReactNode;
  /** The label: one to three words. Past 200 wide it ends in an ellipsis. */
  children: ReactNode;
}

/**
 * A short informational label, such as a status or an offer. It cannot be clicked, so it has no
 * hover, selected or disabled state. Anything people press or toggle is a Chip or a Button. The
 * ref points to the badge.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { intent = 'neutral', icon, children, className, ...props },
  ref,
) {
  return (
    <span
      {...props}
      ref={ref}
      className={cx('cai-badge', intent !== 'neutral' && `cai-badge--${intent}`, className)}
    >
      {icon && <CaielumIcons glyph={icon} className="cai-badge__icon" />}
      <span className="cai-badge__label">{children}</span>
    </span>
  );
});
