import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Radio, RadioControl } from './Radio';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

function Tiers(props: { onChange?: () => void; disabledLuxury?: boolean }) {
  return (
    <fieldset>
      <legend>Hotel tier</legend>
      <Radio label="Standard" name="tier" value="standard" onChange={props.onChange} />
      <Radio label="Deluxe" name="tier" value="deluxe" defaultChecked onChange={props.onChange} />
      <Radio
        label="Luxury"
        name="tier"
        value="luxury"
        disabled={props.disabledLuxury}
        onChange={props.onChange}
      />
    </fieldset>
  );
}

describe('Radio', () => {
  it('is a native radio named by its label', async () => {
    const { container } = render(<Radio label="Deluxe" name="tier" value="deluxe" />);
    const radio = screen.getByRole('radio', { name: 'Deluxe' });
    expect(radio).toHaveClass('cai-radio__input');
    expect(radio).toHaveAttribute('name', 'tier');
    expect(radio).not.toBeChecked();
    expect(container.firstElementChild?.tagName).toBe('LABEL');
    expect(container.querySelector('.cai-radio__control')).toHaveAttribute('aria-hidden', 'true');
    await expectNoAxeViolations(container);
  });

  it('picks one of a group by clicking the circle or the label', async () => {
    const onChange = vi.fn();
    const { container } = render(<Tiers onChange={onChange} />);
    expect(screen.getByRole('radio', { name: 'Deluxe' })).toBeChecked();
    await userEvent.click(screen.getByText('Standard'));
    expect(screen.getByRole('radio', { name: 'Standard' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Deluxe' })).not.toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Luxury' }));
    expect(screen.getByRole('radio', { name: 'Luxury' })).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
    await expectNoAxeViolations(container);
  });

  it('takes one Tab stop per group, on the checked radio, and moves with the arrow keys', async () => {
    render(
      <>
        <Tiers />
        <button type="button">Next</button>
      </>,
    );
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Deluxe' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Luxury' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Luxury' })).toBeChecked();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('can be controlled', async () => {
    function Controlled() {
      const [tier, setTier] = useState('deluxe');
      return (
        <>
          {['standard', 'deluxe'].map((t) => (
            <Radio
              key={t}
              label={t}
              name="tier"
              value={t}
              checked={tier === t}
              onChange={(e) => setTier(e.target.value)}
            />
          ))}
          <output>{tier}</output>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole('radio', { name: 'standard' }));
    expect(screen.getByRole('status')).toHaveTextContent('standard');
    expect(screen.getByRole('radio', { name: 'deluxe' })).not.toBeChecked();
  });

  it('keeps a hidden label for screen readers', async () => {
    const { container } = render(<Radio label="Choose Deluxe" hideLabel />);
    expect(screen.getByRole('radio', { name: 'Choose Deluxe' })).toBeInTheDocument();
    expect(container.querySelector('.cai-radio__label')).toHaveClass('cai-radio__label--hidden');
    await expectNoAxeViolations(container);
  });

  it('cannot be picked when disabled, and a disabled checked radio stays checked', async () => {
    render(
      <>
        <Tiers disabledLuxury />
        <Radio label="Villa" name="stay" disabled defaultChecked />
      </>,
    );
    await userEvent.click(screen.getByText('Luxury'));
    expect(screen.getByRole('radio', { name: 'Luxury' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Deluxe' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Villa' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Villa' })).toBeDisabled();
  });

  it('submits the checked value with a form', async () => {
    render(
      <form data-testid="form">
        <Tiers />
      </form>,
    );
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(new FormData(form).get('tier')).toBe('deluxe');
    await userEvent.click(screen.getByText('Standard'));
    expect(new FormData(form).get('tier')).toBe('standard');
  });

  it('passes native props to the input and classes to the label, and forwards the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Radio ref={ref} label="Deluxe" required className="extra" aria-describedby="hint" />,
    );
    expect(ref.current).toBe(screen.getByRole('radio'));
    expect(ref.current).toBeRequired();
    expect(ref.current).toHaveAttribute('aria-describedby', 'hint');
    expect(container.firstElementChild).toHaveClass('cai-radio', 'extra');
  });
});

describe('RadioControl', () => {
  it('draws the circle for a row that carries the meaning itself', () => {
    const { container } = render(<RadioControl checked disabled />);
    const control = container.firstElementChild!;
    expect(control).toHaveClass(
      'cai-radio__control',
      'cai-radio__control--checked',
      'cai-radio__control--disabled',
    );
    expect(control).toHaveAttribute('aria-hidden', 'true');
  });
});
