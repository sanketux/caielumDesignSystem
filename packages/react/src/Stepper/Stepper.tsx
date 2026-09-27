import { forwardRef, useState, type HTMLAttributes } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { Minus, Plus } from '../CaielumIcons/glyphs';
import { cx } from '../utils/cx';

export interface StepperProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'defaultValue' | 'onChange'
> {
  /** The count, when you control it. */
  value?: number;
  /** The starting count, when the stepper keeps it. Defaults to `min`. */
  defaultValue?: number;
  /** Called with the new count after either button is pressed. */
  onValueChange?: (value: number) => void;
  /** The lowest count. At it, the minus button looks unavailable. */
  min?: number;
  /** The highest count. At it, the plus button looks unavailable. */
  max?: number;
  /** Both buttons off, and the value greyed. */
  disabled?: boolean;
  /** Names the minus button. Keep it short: the group's label gives the context. */
  decrementLabel?: string;
  /** Names the plus button. */
  incrementLabel?: string;
  /** Sends the count with a form, in a hidden input of this name. */
  name?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * A small count changed one at a time with a minus and a plus button. Name the group with
 * `aria-label`, or use StepperRow, which names it with its label. The ref points to the group.
 */
export const Stepper = forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  {
    value,
    defaultValue,
    onValueChange,
    min = 0,
    max = Number.POSITIVE_INFINITY,
    disabled = false,
    decrementLabel = 'Remove one',
    incrementLabel = 'Add one',
    name,
    className,
    ...props
  },
  ref,
) {
  const [own, setOwn] = useState(() => clamp(defaultValue ?? min, min, max));
  // The side the last change came from, so the new value slides in from it.
  const [direction, setDirection] = useState<'up' | 'down' | undefined>();
  const current = clamp(value ?? own, min, max);
  const atMin = current <= min;
  const atMax = current >= max;

  const step = (by: 1 | -1) => {
    if (disabled || (by < 0 ? atMin : atMax)) return;
    const next = current + by;
    setDirection(by > 0 ? 'up' : 'down');
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  return (
    <div
      role="group"
      data-min={Number.isFinite(min) ? min : undefined}
      data-max={Number.isFinite(max) ? max : undefined}
      {...props}
      ref={ref}
      className={cx('cai-stepper', className)}
    >
      <button
        className="cai-stepper__button cai-stepper__button--decrement"
        type="button"
        aria-label={decrementLabel}
        disabled={disabled}
        aria-disabled={!disabled && atMin ? true : undefined}
        onClick={() => step(-1)}
      >
        <CaielumIcons glyph={<Minus />} size="sm" />
      </button>
      <output className="cai-stepper__value" aria-live="polite" data-direction={direction}>
        <span key={current} className="cai-stepper__digits">
          {current}
        </span>
      </output>
      <button
        className="cai-stepper__button cai-stepper__button--increment"
        type="button"
        aria-label={incrementLabel}
        disabled={disabled}
        aria-disabled={!disabled && atMax ? true : undefined}
        onClick={() => step(1)}
      >
        <CaielumIcons glyph={<Plus />} size="sm" />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
});
