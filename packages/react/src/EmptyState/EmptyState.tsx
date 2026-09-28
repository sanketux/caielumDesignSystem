import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../utils/cx';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  /** Says what happened, such as "No packages match these filters". */
  title: ReactNode;
  /** Says what to do next. */
  message?: ReactNode;
  /**
   * Artwork in Figma's 280 × 180 slot: an image URL, drawn with an empty alt, or an element of
   * your own. It is decoration; the title carries the meaning.
   */
  illustration?: string | ReactNode;
  /** The next step, usually a primary Button. It spans the width on a phone. */
  action?: ReactNode;
  /** The title's heading level, to fit the page around it. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/**
 * What a page or list shows when it has nothing to show. A region named by its title. The ref
 * points to the <section>.
 */
export const EmptyState = forwardRef<HTMLElement, EmptyStateProps>(function EmptyState(
  { title, message, illustration, action, headingLevel = 2, className, ...props },
  ref,
) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;

  return (
    <section
      aria-labelledby={titleId}
      {...props}
      ref={ref}
      className={cx('cai-empty-state', className)}
    >
      {typeof illustration === 'string' ? (
        <img className="cai-empty-state__illustration" src={illustration} alt="" />
      ) : isValidElement<{ className?: string; 'aria-hidden'?: boolean }>(illustration) ? (
        cloneElement(illustration, {
          className: cx('cai-empty-state__illustration', illustration.props.className),
          'aria-hidden': true,
        })
      ) : null}
      <div className="cai-empty-state__copy">
        <Heading className="cai-empty-state__title" id={titleId}>
          {title}
        </Heading>
        {message != null && message !== false && (
          <p className="cai-empty-state__message">{message}</p>
        )}
      </div>
      {isValidElement<{ className?: string }>(action)
        ? cloneElement(action as ReactElement<{ className?: string }>, {
            className: cx(action.props.className, 'cai-empty-state__action'),
          })
        : action}
    </section>
  );
});
