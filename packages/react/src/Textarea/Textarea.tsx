import { forwardRef, useId, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'children'
> {
  /** Names the field. Always set it, even when it is hidden. */
  label: ReactNode;
  /** Keeps the label for screen readers but hides it on screen. Use only where the field is obvious. */
  hideLabel?: boolean;
  /** Help that stays under the field, such as what to include. */
  helperText?: ReactNode;
  /** Puts the field in its error state and replaces the helper text. Say how to fix it. */
  error?: ReactNode;
  /**
   * Keeps the message line even when it is empty, so the form does not jump when an error
   * appears. Turn it off only for fields that cannot error and have no helper text.
   */
  showMessage?: boolean;
  /** Classes for the wrapper. Other props go to the textarea. */
  className?: string;
}

/**
 * A multi-line text field with its label and message. It starts 120 high, grows as people type,
 * and can be resized vertically. The native textarea gets every other prop.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    hideLabel = false,
    helperText,
    error,
    showMessage = true,
    className,
    id: idProp,
    required,
    'aria-describedby': describedBy,
    ...textareaProps
  },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? `cai-textarea-${autoId.replace(/:/g, '')}`;
  const invalid = error !== undefined && error !== null && error !== false;
  const message = invalid ? error : helperText;
  const hasMessage = message !== undefined && message !== null && message !== false;
  const messageId = `${id}-message`;

  return (
    <div className={cx('cai-textarea', className)}>
      <label
        className={cx('cai-textarea__label', hideLabel && 'cai-textarea__label--hidden')}
        htmlFor={id}
      >
        {label}
        {required && (
          <span className="cai-textarea__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        {...textareaProps}
        ref={ref}
        id={id}
        required={required}
        className="cai-textarea__field"
        aria-invalid={invalid || undefined}
        aria-describedby={cx(hasMessage && messageId, describedBy) || undefined}
      />
      {(showMessage || hasMessage) && (
        <p className="cai-textarea__message" id={messageId}>
          {hasMessage ? message : null}
        </p>
      )}
    </div>
  );
});
