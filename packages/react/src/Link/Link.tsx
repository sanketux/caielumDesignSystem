import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { cx } from '../utils/cx';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** A glyph after the label, such as `<ArrowSquareOut />` for another site. Decorative. */
  icon?: ReactNode;
  /** Greys it out and removes the href, so it leaves the tab order and cannot be followed. */
  disabled?: boolean;
  children: ReactNode;
}

/**
 * An inline text link, inside a sentence. It takes the text size around it, with the link colour
 * and an underline. A standalone action is a Button. For a router's own link, put the
 * `cai-link` class on it instead. The ref points to the anchor.
 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { icon, disabled = false, href, children, className, ...props },
  ref,
) {
  return (
    <a
      {...props}
      ref={ref}
      href={disabled ? undefined : href}
      {...(disabled ? { role: 'link', 'aria-disabled': true } : {})}
      className={cx('cai-link', className)}
    >
      {children}
      {icon && <CaielumIcons glyph={icon} className="cai-link__icon" />}
    </a>
  );
});
