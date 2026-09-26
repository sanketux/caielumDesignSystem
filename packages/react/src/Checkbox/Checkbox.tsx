import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'children' | 'size'
> {
  /** Names the checkbox. Always set it, even when it is hidden. */
  label: ReactNode;
  /** Keeps the label for screen readers but hides it on screen, as Figma's Show label off does. */
  hideLabel?: boolean;
  /** Classes for the wrapping label. Other props go to the input. */
  className?: string;
}

export interface CheckboxControlProps {
  checked?: boolean;
  disabled?: boolean;
  className?: string;
}

/** The Figma check: 8 by 6, 6px in and 7px down in the 20px box, drawn with a round 2px stroke. */
const Mark = () => (
  <svg className="cai-checkbox__mark" viewBox="0 0 20 20">
    <path d="M6 10l3 3 5-6" />
  </svg>
);

/**
 * The 20px box on its own, for rows that carry the meaning themselves, such as a listbox option
 * in Multi mode. It is hidden from assistive technology; the row says whether it is chosen.
 */
export function CheckboxControl({
  checked = false,
  disabled = false,
  className,
}: CheckboxControlProps) {
  return (
    <span
      className={cx(
        'cai-checkbox__control',
        checked && 'cai-checkbox__control--checked',
        disabled && 'cai-checkbox__control--disabled',
        className,
      )}
      aria-hidden="true"
    >
      <Mark />
    </span>
  );
}

/** A native checkbox with its label. The ref points to the input. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, hideLabel = false, className, ...inputProps },
  ref,
) {
  return (
    <label className={cx('cai-checkbox', className)}>
      <span className="cai-checkbox__box">
        <input {...inputProps} ref={ref} type="checkbox" className="cai-checkbox__input" />
        <span className="cai-checkbox__control" aria-hidden="true">
          <Mark />
        </span>
      </span>
      <span className={cx('cai-checkbox__label', hideLabel && 'cai-checkbox__label--hidden')}>
        {label}
      </span>
    </label>
  );
});
