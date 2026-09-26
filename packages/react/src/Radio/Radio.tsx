import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'children' | 'size'
> {
  /** Names the radio. Always set it, even when it is hidden. */
  label: ReactNode;
  /** Keeps the label for screen readers but hides it on screen, as Figma's Show label off does. */
  hideLabel?: boolean;
  /** Classes for the wrapping label. Other props go to the input. */
  className?: string;
}

export interface RadioControlProps {
  checked?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * The 20px circle on its own, for rows that carry the meaning themselves, such as a listbox
 * option in Single radio mode. It is hidden from assistive technology; the row says whether it
 * is chosen.
 */
export function RadioControl({ checked = false, disabled = false, className }: RadioControlProps) {
  return (
    <span
      className={cx(
        'cai-radio__control',
        checked && 'cai-radio__control--checked',
        disabled && 'cai-radio__control--disabled',
        className,
      )}
      aria-hidden="true"
    />
  );
}

/**
 * A native radio with its label. Radios that share a `name` form a group; put the group in a
 * fieldset with a legend. The ref points to the input.
 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, hideLabel = false, className, ...inputProps },
  ref,
) {
  return (
    <label className={cx('cai-radio', className)}>
      <span className="cai-radio__box">
        <input {...inputProps} ref={ref} type="radio" className="cai-radio__input" />
        <span className="cai-radio__control" aria-hidden="true" />
      </span>
      <span className={cx('cai-radio__label', hideLabel && 'cai-radio__label--hidden')}>
        {label}
      </span>
    </label>
  );
});
