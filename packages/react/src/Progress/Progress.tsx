import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Names the bar, such as "Trip builder". */
  label: string;
  /** Steps done, from 0 to `steps`. The first step's segment fills as someone starts it. */
  value: number;
  /** How many segments. Figma's is the trip builder's eight. */
  steps?: number;
  /** What a screen reader says for the value. Defaults to "Step 3 of 8". */
  valueText?: string;
}

/** Three decimal places of a percentage are enough to land the fill's edge in a gap. */
const percent = (done: number, steps: number) => `${Math.round((done / steps) * 1e5) / 1e3}%`;

/**
 * How far someone is through a flow of steps, as a row of segments that fill one by one. The ref
 * points to the bar.
 */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { label, value, steps = 8, valueText, className, style, ...props },
  ref,
) {
  const count = Math.max(1, Math.round(steps));
  const done = Math.min(count, Math.max(0, Math.round(value)));
  const barStyle =
    count === 8 ? style : ({ ...style, '--cai-progress-steps': count } as CSSProperties);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={done}
      aria-valuetext={valueText ?? `Step ${done} of ${count}`}
      {...props}
      ref={ref}
      className={cx('cai-progress', className)}
      style={barStyle}
    >
      <span className="cai-progress__fill" style={{ inlineSize: percent(done, count) }} />
    </div>
  );
});
