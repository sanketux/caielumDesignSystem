import { forwardRef, type ReactNode } from 'react';
import { buttonProps, Spinner, type ButtonBaseProps } from './shared';

export interface IconButtonProps extends ButtonBaseProps {
  /** The icon. It is hidden from assistive technology; the label names the button. */
  icon: ReactNode;
  /** Names the action, because there is no visible text. */
  'aria-label': string;
}

/** A square button with only an icon. Always give it an accessible label. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, ...props },
  ref,
) {
  return (
    <button ref={ref} {...buttonProps(props, 'cai-button--icon-only')}>
      {props.loading ? (
        <Spinner />
      ) : (
        <span className="cai-button__icon" aria-hidden="true">
          {icon}
        </span>
      )}
    </button>
  );
});
