import { forwardRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '../utils/cx';

export interface DividerProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Vertical stretches to the height of the flex or grid row it sits in. */
  orientation?: 'horizontal' | 'vertical';
  /** Dashed: 4 on, 4 off. */
  variant?: 'solid' | 'dashed';
  /** Short text between two rules, such as "or". It is read out, as text. */
  label?: ReactNode;
}

/**
 * A thin rule between content. Without a label it is an <hr>, a separator to screen readers;
 * pass role="none" where it is only decoration. With a label it is a <div>, so the text is read.
 * The ref points to the rule.
 */
export const Divider = forwardRef<HTMLElement, DividerProps>(function Divider(
  { orientation = 'horizontal', variant = 'solid', label, className, ...props },
  ref,
) {
  const labelled = label !== undefined && label !== null && label !== false;
  const classes = cx(
    'cai-divider',
    orientation === 'vertical' && 'cai-divider--vertical',
    variant === 'dashed' && 'cai-divider--dashed',
    labelled && 'cai-divider--label',
    className,
  );

  if (labelled) {
    return (
      <div {...props} ref={ref as Ref<HTMLDivElement>} className={classes}>
        <span className="cai-divider__label">{label}</span>
      </div>
    );
  }

  return (
    <hr
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
      {...props}
      ref={ref as Ref<HTMLHRElement>}
      className={classes}
    />
  );
});
