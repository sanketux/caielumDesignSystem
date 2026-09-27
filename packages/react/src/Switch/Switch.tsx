import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface SwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'role' | 'children' | 'size'
> {
  /** Names the switch. Always set it, even when it is hidden. */
  label: ReactNode;
  /** Keeps the label for screen readers but hides it on screen, as Figma's Show label off does. */
  hideLabel?: boolean;
  /** Classes for the wrapping label. Other props go to the input. */
  className?: string;
}

/**
 * An on/off setting that takes effect at once. It is a native checkbox with role="switch", so
 * `checked`, `defaultChecked` and `onChange` work as they do on a checkbox. Anything that waits
 * for a submit is a Checkbox. The ref points to the input.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, hideLabel = false, className, ...inputProps },
  ref,
) {
  return (
    <label className={cx('cai-switch', className)}>
      <span className="cai-switch__box">
        <input
          {...inputProps}
          ref={ref}
          type="checkbox"
          role="switch"
          className="cai-switch__input"
        />
        <span className="cai-switch__track" aria-hidden="true">
          <span className="cai-switch__knob" />
        </span>
      </span>
      <span className={cx('cai-switch__label', hideLabel && 'cai-switch__label--hidden')}>
        {label}
      </span>
    </label>
  );
});
