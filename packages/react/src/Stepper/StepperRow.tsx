import { forwardRef, useId, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { Stepper, type StepperProps } from './Stepper';

export interface StepperRowProps extends StepperProps {
  /** What is being counted, such as Adults. It names the stepper. */
  label: ReactNode;
  /** A second line, such as an age range. It describes the stepper. */
  sublabel?: ReactNode;
}

/**
 * A Stepper in a bordered row with a label and an optional sublabel, as in a traveller picker.
 * Props other than the two labels go to the Stepper; the ref points to the row.
 */
export const StepperRow = forwardRef<HTMLDivElement, StepperRowProps>(function StepperRow(
  { label, sublabel, className, style, ...props },
  ref,
) {
  const id = useId();
  return (
    <div ref={ref} className={cx('cai-stepper-row', className)} style={style}>
      <div className="cai-stepper-row__labels">
        <span className="cai-stepper-row__label" id={`${id}-label`}>
          {label}
        </span>
        {sublabel && (
          <span className="cai-stepper-row__sublabel" id={`${id}-sublabel`}>
            {sublabel}
          </span>
        )}
      </div>
      <Stepper
        aria-labelledby={`${id}-label`}
        aria-describedby={sublabel ? `${id}-sublabel` : undefined}
        {...props}
      />
    </div>
  );
});
