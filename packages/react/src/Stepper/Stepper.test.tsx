import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Stepper } from './Stepper';
import { StepperRow } from './StepperRow';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const minus = () => screen.getByRole('button', { name: 'Remove one' });
const plus = () => screen.getByRole('button', { name: 'Add one' });
const value = () => screen.getByRole('status');

describe('Stepper', () => {
  it('is a named group of two buttons around an announced value', async () => {
    const { container } = render(<Stepper aria-label="Rooms" defaultValue={2} min={1} max={4} />);
    const group = screen.getByRole('group', { name: 'Rooms' });
    expect(group.className).toBe('cai-stepper');
    expect(group).toHaveAttribute('data-min', '1');
    expect(group).toHaveAttribute('data-max', '4');
    expect(value()).toHaveTextContent('2');
    expect(value()).toHaveAttribute('aria-live', 'polite');
    expect(minus()).toHaveClass('cai-stepper__button', 'cai-stepper__button--decrement');
    expect(plus()).toHaveClass('cai-stepper__button', 'cai-stepper__button--increment');
    expect(minus()).not.toHaveAttribute('aria-disabled');
    expect(minus().querySelector('.cai-icon')).toHaveClass('cai-icon--sm');
    await expectNoAxeViolations(container);
  });

  it('counts up and down, with the direction the value came from', () => {
    const onValueChange = vi.fn();
    render(<Stepper aria-label="Rooms" defaultValue={2} onValueChange={onValueChange} />);
    fireEvent.click(plus());
    expect(value()).toHaveTextContent('3');
    expect(value()).toHaveAttribute('data-direction', 'up');
    fireEvent.click(minus());
    fireEvent.click(minus());
    expect(value()).toHaveTextContent('1');
    expect(value()).toHaveAttribute('data-direction', 'down');
    expect(onValueChange.mock.calls).toEqual([[3], [2], [1]]);
  });

  it('stops at min and max, keeping the spent button focusable', () => {
    const onValueChange = vi.fn();
    render(<Stepper aria-label="Children" min={0} max={1} onValueChange={onValueChange} />);
    expect(value()).toHaveTextContent('0');
    expect(minus()).toHaveAttribute('aria-disabled', 'true');
    expect(minus()).not.toBeDisabled();
    fireEvent.click(minus());
    expect(onValueChange).not.toHaveBeenCalled();

    plus().focus();
    fireEvent.click(plus());
    expect(value()).toHaveTextContent('1');
    expect(plus()).toHaveAttribute('aria-disabled', 'true');
    expect(plus()).toHaveFocus();
    expect(minus()).not.toHaveAttribute('aria-disabled');
    fireEvent.click(plus());
    expect(onValueChange.mock.calls).toEqual([[1]]);
  });

  it('follows a controlled value', () => {
    function Controlled() {
      const [n, setN] = useState(5);
      return (
        <>
          <Stepper aria-label="Nights" value={n} onValueChange={setN} max={6} />
          <button type="button" onClick={() => setN(1)}>
            Reset
          </button>
        </>
      );
    }
    render(<Controlled />);
    fireEvent.click(plus());
    expect(value()).toHaveTextContent('6');
    expect(plus()).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(value()).toHaveTextContent('1');
  });

  it('turns both buttons off when disabled', () => {
    const onValueChange = vi.fn();
    render(<Stepper aria-label="Rooms" defaultValue={2} disabled onValueChange={onValueChange} />);
    expect(minus()).toBeDisabled();
    expect(plus()).toBeDisabled();
    expect(minus()).not.toHaveAttribute('aria-disabled');
    fireEvent.click(plus());
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('sends the count with a form, and takes its own button names', () => {
    const { container } = render(
      <form>
        <Stepper
          aria-label="Adults"
          name="adults"
          defaultValue={2}
          decrementLabel="Remove an adult"
          incrementLabel="Add an adult"
        />
      </form>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Add an adult' }));
    expect(new FormData(container.querySelector('form')!).get('adults')).toBe('3');
    expect(screen.getByRole('button', { name: 'Remove an adult' })).toBeInTheDocument();
  });

  it('passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Stepper ref={ref} aria-label="Rooms" className="mine" data-x="1" />);
    expect(ref.current).toHaveClass('cai-stepper', 'mine');
    expect(ref.current).toHaveAttribute('data-x', '1');
    expect(ref.current).not.toHaveAttribute('data-max');
  });
});

describe('StepperRow', () => {
  it('names the stepper with its label and describes it with its sublabel', async () => {
    const { container } = render(
      <StepperRow label="Adults" sublabel="12 years and above" defaultValue={2} min={1} />,
    );
    const row = container.firstElementChild!;
    expect(row.className).toBe('cai-stepper-row');
    const group = screen.getByRole('group', { name: 'Adults' });
    expect(group).toHaveAccessibleDescription('12 years and above');
    expect(screen.getByText('Adults')).toHaveClass('cai-stepper-row__label');
    expect(screen.getByText('12 years and above')).toHaveClass('cai-stepper-row__sublabel');
    await expectNoAxeViolations(container);
  });

  it('leaves out the sublabel, and passes stepper props through', () => {
    const ref = createRef<HTMLDivElement>();
    render(<StepperRow ref={ref} label="Rooms" disabled className="mine" />);
    expect(ref.current).toHaveClass('cai-stepper-row', 'mine');
    expect(ref.current!.querySelector('.cai-stepper-row__sublabel')).toBeNull();
    expect(screen.getByRole('group', { name: 'Rooms' })).not.toHaveAttribute('aria-describedby');
    expect(plus()).toBeDisabled();
  });
});
