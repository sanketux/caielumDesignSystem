import type { ButtonHTMLAttributes, MouseEvent } from 'react';
import { cx } from '../utils/cx';

export type ButtonIntent = 'primary' | 'secondary' | 'tertiary' | 'destructive';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonBaseProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'aria-busy'
> {
  /** Visual weight. Use one primary action per view. */
  intent?: ButtonIntent;
  /** Height: xs 32, sm 40, md 48, lg 56. xs and sm are below the 44px touch target. */
  size?: ButtonSize;
  /**
   * Shows a spinner and ignores clicks while work is in progress.
   * The button stays focusable and keeps its colours.
   */
  loading?: boolean;
}

export function buttonProps(
  {
    intent = 'primary',
    size = 'md',
    loading = false,
    disabled,
    className,
    onClick,
    type = 'button',
    ...rest
  }: ButtonBaseProps,
  extraClass?: string,
): ButtonHTMLAttributes<HTMLButtonElement> {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      // Also stops a submit button from submitting its form again.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return {
    ...rest,
    type,
    disabled,
    'aria-busy': loading || undefined,
    'aria-disabled': loading || rest['aria-disabled'] || undefined,
    className: cx(
      'cai-button',
      `cai-button--${intent}`,
      `cai-button--${size}`,
      extraClass,
      className,
    ),
    onClick: handleClick,
  };
}

export function Spinner() {
  return <span className="cai-button__spinner" aria-hidden="true" />;
}
