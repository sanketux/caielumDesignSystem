import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { cx } from '../utils/cx';

export interface InputFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'prefix' | 'size' | 'children'
> {
  /** Names the field. Always set it, even when it is hidden. */
  label: ReactNode;
  /** Keeps the label for screen readers but hides it on screen. Use only where the field is obvious. */
  hideLabel?: boolean;
  /** Help that stays under the field, such as a format or why it is needed. */
  helperText?: ReactNode;
  /** Puts the field in its error state and replaces the helper text. Say how to fix it. */
  error?: ReactNode;
  /**
   * Keeps the message line even when it is empty, so the form does not jump when an error
   * appears. Turn it off only for fields that cannot error and have no helper text.
   */
  showMessage?: boolean;
  /** A fixed start to the value, such as a country code. */
  prefix?: ReactNode;
  /** A Phosphor glyph before the value, sized as CaielumIcons sm. Decorative. */
  leadingIcon?: ReactNode;
  /** A Phosphor glyph after the value, sized as CaielumIcons sm. Decorative. */
  trailingIcon?: ReactNode;
  /** Classes for the wrapper. Other props go to the input. */
  className?: string;
}

/** A single-line text field with its label and message. The native input gets every other prop. */
export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  {
    label,
    hideLabel = false,
    helperText,
    error,
    showMessage = true,
    prefix,
    leadingIcon,
    trailingIcon,
    className,
    id: idProp,
    required,
    'aria-describedby': describedBy,
    ...inputProps
  },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? `cai-field-${autoId.replace(/:/g, '')}`;
  const invalid = error !== undefined && error !== null && error !== false;
  const message = invalid ? error : helperText;
  const hasMessage = message !== undefined && message !== null && message !== false;
  const messageId = `${id}-message`;
  const prefixId = `${id}-prefix`;

  return (
    <div className={cx('cai-input-field', className)}>
      <label
        className={cx('cai-input-field__label', hideLabel && 'cai-input-field__label--hidden')}
        htmlFor={id}
      >
        {label}
        {required && (
          <span className="cai-input-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="cai-input-field__control">
        {prefix !== undefined && (
          <span className="cai-input-field__prefix" id={prefixId}>
            {prefix}
          </span>
        )}
        {leadingIcon && (
          <CaielumIcons size="sm" glyph={leadingIcon} className="cai-input-field__icon" />
        )}
        <input
          {...inputProps}
          ref={ref}
          id={id}
          required={required}
          className="cai-input-field__input"
          aria-invalid={invalid || undefined}
          aria-describedby={
            cx(prefix !== undefined && prefixId, hasMessage && messageId, describedBy) || undefined
          }
        />
        {trailingIcon && (
          <CaielumIcons size="sm" glyph={trailingIcon} className="cai-input-field__icon" />
        )}
      </div>
      {(showMessage || hasMessage) && (
        <p className="cai-input-field__message" id={messageId}>
          {hasMessage ? message : null}
        </p>
      )}
    </div>
  );
});
