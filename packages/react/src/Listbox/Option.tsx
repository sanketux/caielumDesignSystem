import { forwardRef, type LiHTMLAttributes, type ReactNode } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { cx } from '../utils/cx';

export type OptionIndicator = 'check' | 'radio' | 'checkbox';

export interface OptionProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'children'> {
  /** The option's text. It never wraps; long text ends with an ellipsis. */
  children: ReactNode;
  /** A check after the label, or a radio or checkbox before it. */
  indicator?: OptionIndicator;
  /** The committed value. */
  selected?: boolean;
  /** The keyboard highlight. Separate from `selected`: you can move over one row while another holds the value. */
  active?: boolean;
  /** Shown, but cannot be picked. */
  disabled?: boolean;
  /** A Phosphor glyph before the label, sized as CaielumIcons sm. Decorative. */
  icon?: ReactNode;
  /** Short text after the label, such as a package count. */
  meta?: ReactNode;
}

const Check = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
  </svg>
);

/** One row of a listbox. Listbox renders these for you; use Option directly only to show one. */
export const Option = forwardRef<HTMLLIElement, OptionProps>(function Option(
  {
    children,
    indicator = 'check',
    selected = false,
    active = false,
    disabled = false,
    icon,
    meta,
    className,
    ...props
  },
  ref,
) {
  return (
    <li
      {...props}
      ref={ref}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      className={cx(
        'cai-option',
        `cai-option--${indicator}`,
        active && 'cai-option--active',
        className,
      )}
    >
      {indicator !== 'check' && (
        // The system's Radio or Checkbox control. The row carries the meaning, so it is hidden.
        <span className="cai-option__control" aria-hidden="true">
          <span
            className={cx(
              `cai-${indicator}__control`,
              selected && `cai-${indicator}__control--checked`,
              disabled && `cai-${indicator}__control--disabled`,
            )}
          >
            {indicator === 'checkbox' && (
              <svg className="cai-checkbox__mark" viewBox="0 0 20 20">
                <path d="M6 10l3 3 5-6" />
              </svg>
            )}
          </span>
        </span>
      )}
      {icon && <CaielumIcons size="sm" glyph={icon} className="cai-option__icon" />}
      <span className="cai-option__label">{children}</span>
      {meta !== undefined && meta !== null && <span className="cai-option__meta">{meta}</span>}
      {indicator === 'check' && selected && (
        <CaielumIcons size="sm" glyph={<Check />} className="cai-option__check" />
      )}
    </li>
  );
});
