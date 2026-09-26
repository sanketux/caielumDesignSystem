import { forwardRef, type ReactNode } from 'react';
import { buttonProps, Spinner, type ButtonBaseProps } from './shared';

export interface ButtonProps extends ButtonBaseProps {
  /** The visible label. Keep it short and start with a verb. */
  children: ReactNode;
  /** Icon before the label. Replaced by the spinner while loading. */
  iconLeft?: ReactNode;
  /** Icon after the label. */
  iconRight?: ReactNode;
}

/** Triggers an action. For navigation, use a link. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, iconLeft, iconRight, ...props },
  ref,
) {
  const leading = props.loading ? (
    <Spinner />
  ) : iconLeft ? (
    <span className="cai-button__icon" aria-hidden="true">
      {iconLeft}
    </span>
  ) : null;

  return (
    <button ref={ref} {...buttonProps(props)}>
      {leading}
      <span className="cai-button__label">{children}</span>
      {iconRight ? (
        <span className="cai-button__icon" aria-hidden="true">
          {iconRight}
        </span>
      ) : null}
    </button>
  );
});
