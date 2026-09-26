import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox, CheckboxControl } from './Checkbox';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('Checkbox', () => {
  it('is a native checkbox named by its label', async () => {
    const { container } = render(<Checkbox label="Honeymoon" name="types" value="honeymoon" />);
    const box = screen.getByRole('checkbox', { name: 'Honeymoon' });
    expect(box).toHaveClass('cai-checkbox__input');
    expect(box).toHaveAttribute('name', 'types');
    expect(box).not.toBeChecked();
    expect(container.firstElementChild?.tagName).toBe('LABEL');
    expect(container.querySelector('.cai-checkbox__control')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(container.querySelector('.cai-checkbox__mark path')).toHaveAttribute(
      'd',
      'M6 10l3 3 5-6',
    );
    await expectNoAxeViolations(container);
  });

  it('toggles by clicking the box or the label, and with Space', async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Leisure" onChange={onChange} />);
    const box = screen.getByRole('checkbox');
    await userEvent.tab();
    expect(box).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(box).toBeChecked();
    await userEvent.click(screen.getByText('Leisure'));
    expect(box).not.toBeChecked();
    await userEvent.click(box);
    expect(box).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('can be controlled', async () => {
    function Controlled() {
      const [on, setOn] = useState(true);
      return <Checkbox label="Culture" checked={on} onChange={(e) => setOn(e.target.checked)} />;
    }
    render(<Controlled />);
    const box = screen.getByRole('checkbox');
    expect(box).toBeChecked();
    await userEvent.click(box);
    expect(box).not.toBeChecked();
  });

  it('keeps a hidden label for screen readers', async () => {
    const { container } = render(<Checkbox label="Select all" hideLabel />);
    expect(screen.getByRole('checkbox', { name: 'Select all' })).toBeInTheDocument();
    expect(container.querySelector('.cai-checkbox__label')).toHaveClass(
      'cai-checkbox__label--hidden',
    );
    await expectNoAxeViolations(container);
  });

  it('is skipped by Tab and cannot change when disabled, checked or not', async () => {
    const { container } = render(
      <>
        <Checkbox label="Adventure" disabled defaultChecked />
        <button type="button">Next</button>
      </>,
    );
    const box = screen.getByRole('checkbox');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    await userEvent.click(screen.getByText('Adventure'));
    expect(box).toBeChecked();
    expect(box).toBeDisabled();
    await expectNoAxeViolations(container);
  });

  it('submits with a form', () => {
    render(
      <form data-testid="form">
        <Checkbox label="Honeymoon" name="types" value="honeymoon" defaultChecked />
        <Checkbox label="Leisure" name="types" value="leisure" />
      </form>,
    );
    const data = new FormData(screen.getByTestId('form') as HTMLFormElement);
    expect(data.getAll('types')).toEqual(['honeymoon']);
  });

  it('passes native props to the input and classes to the label, and forwards the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Checkbox ref={ref} label="Terms" required className="extra" aria-describedby="hint" />,
    );
    expect(ref.current).toBe(screen.getByRole('checkbox'));
    expect(ref.current).toBeRequired();
    expect(ref.current).toHaveAttribute('aria-describedby', 'hint');
    expect(container.firstElementChild).toHaveClass('cai-checkbox', 'extra');
  });
});

describe('CheckboxControl', () => {
  it('draws the box for a row that carries the meaning itself', () => {
    const { container } = render(<CheckboxControl checked disabled />);
    const control = container.firstElementChild!;
    expect(control).toHaveClass(
      'cai-checkbox__control',
      'cai-checkbox__control--checked',
      'cai-checkbox__control--disabled',
    );
    expect(control).toHaveAttribute('aria-hidden', 'true');
    expect(control.querySelector('.cai-checkbox__mark')).not.toBeNull();
  });
});
