import { forwardRef, useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  /** A second line, such as the price. Show it when the choice is a price decision. */
  sublabel?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue' | 'role'
> {
  /** Names the group for screen readers, such as "Hotel tier". */
  label: string;
  /** Two to four options. */
  options: SegmentedOption[];
  /** The chosen value, when you control it. Pair with onChange. */
  value?: string | null;
  /** The value chosen to start with, when the control keeps its own. */
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  /** The form field name. One is made up if you leave it out. */
  name?: string;
  /** Disables every option. */
  disabled?: boolean;
  /** Makes a choice required before a form submits. */
  required?: boolean;
}

/**
 * One choice of two to four, side by side on a track, as native radios: the arrow keys move the
 * choice and forms submit it. It lays itself out by its own width: under 480px the segments
 * go into two columns. The ref points to the wrapper.
 */
export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    {
      label,
      options,
      value,
      defaultValue = null,
      onChange,
      name,
      disabled = false,
      required = false,
      className,
      ...props
    },
    ref,
  ) {
    const autoName = useId();
    const [own, setOwn] = useState<string | null>(defaultValue);
    const controlled = value !== undefined;
    const chosen = controlled ? value : own;

    return (
      <div
        {...props}
        ref={ref}
        role="radiogroup"
        aria-label={label}
        className={cx('cai-segmented', className)}
      >
        <div className="cai-segmented__track">
          {options.map((option, i) => (
            <label key={option.value} className="cai-segmented__segment">
              <input
                className="cai-segmented__input"
                type="radio"
                name={name ?? autoName}
                value={option.value}
                checked={chosen === option.value}
                disabled={disabled || option.disabled}
                required={required && i === 0 ? true : undefined}
                onChange={() => {
                  if (!controlled) setOwn(option.value);
                  onChange?.(option.value);
                }}
              />
              <span className="cai-segmented__label">{option.label}</span>
              {option.sublabel !== undefined && option.sublabel !== null && (
                <>
                  {/* Not drawn in the flex column, but read: "Standard ₹22,400", not one word. */}{' '}
                  <span className="cai-segmented__sublabel">{option.sublabel}</span>
                </>
              )}
            </label>
          ))}
        </div>
      </div>
    );
  },
);
