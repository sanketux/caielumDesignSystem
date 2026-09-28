import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export interface CarouselDotsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The slide showing, counting from 1. */
  active: number;
  /** How many slides. Six is the ceiling, as in Figma: past six, write a counter instead. */
  count?: number;
  /** What a screen reader says for the row. Defaults to "Slide 2 of 6". */
  label?: string;
}

/**
 * Which slide of a gallery is showing, as a row of dots. The active dot stretches as well as
 * turning white. It is an indicator, not a control: pair it with arrow buttons. The ref points to
 * the row.
 */
export const CarouselDots = forwardRef<HTMLDivElement, CarouselDotsProps>(function CarouselDots(
  { active, count = 6, label, className, ...props },
  ref,
) {
  const total = Math.max(1, Math.round(count));
  const current = Math.min(total, Math.max(1, Math.round(active)));

  return (
    <div
      role="img"
      aria-label={label ?? `Slide ${current} of ${total}`}
      {...props}
      ref={ref}
      className={cx('cai-carousel-dots', className)}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cx(
            'cai-carousel-dots__dot',
            i + 1 === current && 'cai-carousel-dots__dot--active',
          )}
        />
      ))}
    </div>
  );
});
