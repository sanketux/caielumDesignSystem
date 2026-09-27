import {
  forwardRef,
  useId,
  useState,
  type ClipboardEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { CircleNotch } from '../CaielumIcons/glyphs';
import { cx } from '../utils/cx';

export type OtpInputStatus = 'default' | 'verifying' | 'error' | 'success';

export interface OtpInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'type'
  | 'size'
  | 'maxLength'
  | 'minLength'
  | 'pattern'
  | 'inputMode'
  | 'autoComplete'
  | 'children'
  | 'prefix'
> {
  /** How many digits the code has. */
  length?: number;
  /** The digits typed so far, when you control it. Pair with onChange. */
  value?: string;
  /** The digits to start with, when the field keeps its own. */
  defaultValue?: string;
  /** Called with the digits whenever they change. Anything but digits is dropped. */
  onChange?: (value: string) => void;
  /** Called once the last digit is in, with the whole code: the moment to check it. */
  onComplete?: (code: string) => void;
  /** Where the code went, above the boxes, such as "Enter the code sent to +91 98220 00000." It names the field. */
  prompt?: ReactNode;
  /** Names the field for screen readers when there is no prompt. */
  label?: string;
  /** Shows the Change link after the prompt, so a wrong number is not a dead end. */
  onChangeNumber?: () => void;
  /** The Change link's text. */
  changeLabel?: ReactNode;
  /** Error colours the boxes and the message; verifying adds a spinner; both it and success make the field read-only. */
  status?: OtpInputStatus;
  /** The line under the boxes: a hint, what is happening, or in the error state how to fix it. */
  message?: ReactNode;
  /**
   * Keeps the message line even when it is empty, so nothing jumps when a message arrives.
   * Turn it off only when the field shows no messages.
   */
  showMessage?: boolean;
  /** The resend countdown, such as "Resend in 23s". Your page runs the timer. */
  countdown?: ReactNode;
  /** Shows the Resend code link. Offer it when the countdown ends, and in the error state. */
  onResend?: () => void;
  /** The Resend code link's text. */
  resendLabel?: ReactNode;
  /** Classes for the wrapper. Other props go to the input. */
  className?: string;
}

const digitsOnly = (s: string) => s.replace(/\D/g, '');

/**
 * A one-time code, one digit to a box. It is one text input under the boxes, with
 * autocomplete="one-time-code", so SMS autofill, paste and backspace work as they do in any
 * field. A pasted code fills every box. Digits are never masked. The ref points to the input.
 */
export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(function OtpInput(
  {
    length = 6,
    value,
    defaultValue = '',
    onChange,
    onComplete,
    prompt,
    label = 'Verification code',
    onChangeNumber,
    changeLabel = 'Change',
    status = 'default',
    message,
    showMessage = true,
    countdown,
    onResend,
    resendLabel = 'Resend code',
    className,
    id: idProp,
    readOnly,
    disabled,
    onPaste,
    onSelect,
    'aria-describedby': describedBy,
    ...inputProps
  },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? `cai-otp-${autoId.replace(/:/g, '')}`;
  const promptId = `${id}-prompt`;
  const messageId = `${id}-message`;

  const [own, setOwn] = useState(() => digitsOnly(defaultValue).slice(0, length));
  const controlled = value !== undefined;
  const code = controlled ? digitsOnly(value).slice(0, length) : own;

  const hasPrompt = prompt !== undefined && prompt !== null && prompt !== false;
  const hasMessage = message !== undefined && message !== null && message !== false;
  const hasCountdown = countdown !== undefined && countdown !== null && countdown !== false;
  const invalid = status === 'error';
  const locked = readOnly || status === 'verifying' || status === 'success';

  const commit = (next: string) => {
    const clean = digitsOnly(next).slice(0, length);
    if (clean === code) return;
    if (!controlled) setOwn(clean);
    onChange?.(clean);
    if (clean.length === length) onComplete?.(clean);
  };

  // A pasted code replaces what is there, so it lands in every box, whatever was typed before.
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented || locked || disabled) return;
    const pasted = digitsOnly(event.clipboardData.getData('text'));
    if (!pasted) return;
    event.preventDefault();
    commit(pasted.length >= length ? pasted : code + pasted);
  };

  // The caret stays after the last digit, where the active box is, so the boxes never disagree
  // with where typing goes. Backspace takes the last digit off.
  const handleSelect = (event: SyntheticEvent<HTMLInputElement>) => {
    onSelect?.(event);
    const input = event.currentTarget;
    const end = input.value.length;
    if (input.selectionStart !== end || input.selectionEnd !== end) {
      input.setSelectionRange(end, end);
    }
  };

  const active = Math.min(code.length, length - 1);

  return (
    <div
      className={cx(
        'cai-otp',
        status === 'verifying' && 'cai-otp--verifying',
        status === 'success' && 'cai-otp--success',
        className,
      )}
    >
      {hasPrompt && (
        <p className="cai-otp__prompt">
          <span className="cai-otp__prompt-text" id={promptId}>
            {prompt}
          </span>
          {onChangeNumber && (
            <button
              type="button"
              className="cai-otp__link"
              aria-describedby={promptId}
              onClick={onChangeNumber}
            >
              {changeLabel}
            </button>
          )}
        </p>
      )}
      <div className="cai-otp__field">
        <input
          {...inputProps}
          ref={ref}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          pattern={`[0-9]{${length}}`}
          spellCheck={false}
          className="cai-otp__input"
          value={code}
          readOnly={locked || undefined}
          disabled={disabled}
          aria-label={hasPrompt ? undefined : label}
          aria-labelledby={hasPrompt ? promptId : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={cx(hasMessage && messageId, describedBy) || undefined}
          onChange={(event) => commit(event.target.value)}
          onPaste={handlePaste}
          onSelect={handleSelect}
        />
        <div className="cai-otp__boxes" aria-hidden="true">
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              className={cx(
                'cai-otp__box',
                i < code.length && 'cai-otp__box--filled',
                i === active && 'cai-otp__box--active',
              )}
            >
              {code[i]}
            </span>
          ))}
        </div>
      </div>
      {(showMessage || hasMessage || status === 'verifying') && (
        <p className="cai-otp__message" id={messageId} aria-live="polite">
          {/* Always here; the stylesheet shows it only while verifying. */}
          <CaielumIcons size="sm" glyph={<CircleNotch />} className="cai-otp__spinner" />
          {hasMessage ? message : null}
        </p>
      )}
      {(hasCountdown || onResend) && (
        <p className="cai-otp__resend">
          {hasCountdown && <span className="cai-otp__countdown">{countdown}</span>}
          {onResend && (
            <button type="button" className="cai-otp__link" onClick={onResend}>
              {resendLabel}
            </button>
          )}
        </p>
      )}
    </div>
  );
});
