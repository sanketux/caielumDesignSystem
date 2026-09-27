import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { CheckCircle, Info, Warning, WarningCircle, X } from '../CaielumIcons/glyphs';
import { cx } from '../utils/cx';

export type AlertIntent = 'info' | 'positive' | 'notice' | 'negative';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The tint, colour and glyph. Each intent has its own glyph, so it never rests on colour. */
  intent?: AlertIntent;
  /** A short first line in the intent's colour. */
  title?: ReactNode;
  /** The message, in neutral text. */
  children?: ReactNode;
  /** Shows the leading icon, as Figma's isLeadingIcon does. */
  showIcon?: boolean;
  /** Names the icon for screen readers. Defaults to the intent: Information, Success, Warning or Error. */
  iconLabel?: string;
  /** Shows the close button, Figma's trailing icon, and is called when it is pressed. */
  onDismiss?: () => void;
  /** The close button's accessible name. */
  dismissLabel?: string;
  /** Floats it as a toast: elevation 2 and at most 420 wide. Inline alerts leave it off. */
  toast?: boolean;
}

const GLYPHS: Record<AlertIntent, ReactNode> = {
  info: <Info />,
  positive: <CheckCircle />,
  notice: <Warning />,
  negative: <WarningCircle />,
};

const LABELS: Record<AlertIntent, string> = {
  info: 'Information',
  positive: 'Success',
  notice: 'Warning',
  negative: 'Error',
};

/**
 * A message on a tinted card, inline or as a toast. It does not announce itself: when it
 * appears after the page has loaded, pass role="status", or role="alert" for an error that needs
 * attention now. The ref points to the card.
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    intent = 'info',
    title,
    children,
    showIcon = true,
    iconLabel,
    onDismiss,
    dismissLabel = 'Dismiss',
    toast = false,
    className,
    ...props
  },
  ref,
) {
  const hasTitle = title !== undefined && title !== null && title !== false;
  const hasMessage = children !== undefined && children !== null && children !== false;
  return (
    <div
      {...props}
      ref={ref}
      className={cx(
        'cai-alert',
        intent !== 'info' && `cai-alert--${intent}`,
        toast && 'cai-alert--toast',
        className,
      )}
    >
      {showIcon && (
        <CaielumIcons
          size="lg"
          glyph={GLYPHS[intent]}
          label={iconLabel ?? LABELS[intent]}
          className="cai-alert__icon"
        />
      )}
      <div className="cai-alert__copy">
        {hasTitle && <p className="cai-alert__title">{title}</p>}
        {hasMessage && <p className="cai-alert__message">{children}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="cai-alert__close"
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <CaielumIcons size="lg" glyph={<X />} />
        </button>
      )}
    </div>
  );
});
