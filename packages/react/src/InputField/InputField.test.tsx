import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { InputField } from './InputField';

const Glyph = () => <svg data-testid="glyph" viewBox="0 0 256 256" />;

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('InputField', () => {
  it('names the input with its label', async () => {
    const { container } = render(<InputField label="Full name" />);
    const input = screen.getByRole('textbox', { name: 'Full name' });
    expect(input).toHaveClass('cai-input-field__input');
    expect(container.firstElementChild).toHaveClass('cai-input-field');
    await expectNoAxeViolations(container);
  });

  it('keeps a hidden label available to screen readers', () => {
    render(<InputField label="Search destinations" hideLabel />);
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Search destinations' });
    expect(input.labels?.[0]).toHaveClass('cai-input-field__label--hidden');
  });

  it('describes the input with its helper text', async () => {
    const { container } = render(<InputField label="Email" helperText="We reply within a day." />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('We reply within a day.');
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
    await expectNoAxeViolations(container);
  });

  it('shows an error in place of the helper text and marks the input invalid', async () => {
    const { container } = render(
      <InputField
        label="Email"
        helperText="We reply within a day."
        error="Enter an email like name@example.com."
      />,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter an email like name@example.com.');
    expect(screen.queryByText('We reply within a day.')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('keeps an empty message line by default, so an error does not move the form', () => {
    const { container } = render(<InputField label="City" />);
    const message = container.querySelector('.cai-input-field__message');
    expect(message).toBeEmptyDOMElement();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('drops the message line when asked, if there is nothing to say', () => {
    const { container } = render(<InputField label="City" showMessage={false} />);
    expect(container.querySelector('.cai-input-field__message')).toBeNull();
  });

  it('marks required fields natively, with a visual asterisk hidden from screen readers', async () => {
    const { container } = render(<InputField label="Phone" required />);
    const input = screen.getByRole('textbox', { name: 'Phone' });
    expect(input).toBeRequired();
    expect(container.querySelector('.cai-input-field__required')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expectNoAxeViolations(container);
  });

  it('reads a prefix as part of the description', () => {
    render(<InputField label="Phone" prefix="+91" helperText="We call once." />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('+91 We call once.');
  });

  it('wraps icons in CaielumIcons and hides them from assistive technology', async () => {
    const { container } = render(
      <InputField label="Search" leadingIcon={<Glyph />} trailingIcon={<Glyph />} />,
    );
    const icons = container.querySelectorAll('.cai-input-field__icon');
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => {
      expect(icon).toHaveClass('cai-icon', 'cai-icon--sm');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });
    await expectNoAxeViolations(container);
  });

  it('takes typing and calls onChange', async () => {
    const onChange = vi.fn();
    render(<InputField label="Full name" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'Asha');
    expect(screen.getByRole('textbox')).toHaveValue('Asha');
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it('is skipped by Tab and ignores typing when disabled', async () => {
    const { container } = render(
      <>
        <InputField label="Promo code" disabled defaultValue="SUMMER" />
        <button type="button">Next</button>
      </>,
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(screen.getByRole('textbox')).toBeDisabled();
    await expectNoAxeViolations(container);
  });

  it('can be focused but not edited when read-only', async () => {
    const { container } = render(
      <InputField label="Booking reference" readOnly value="CAI-4821" />,
    );
    await userEvent.tab();
    const input = screen.getByRole('textbox');
    expect(input).toHaveFocus();
    await userEvent.type(input, 'x');
    expect(input).toHaveValue('CAI-4821');
    await expectNoAxeViolations(container);
  });

  it('passes native props to the input and classes to the wrapper, and forwards the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <InputField
        ref={ref}
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="name@example.com"
        className="extra"
        aria-describedby="outside-hint"
      />,
    );
    expect(ref.current).toBe(screen.getByRole('textbox'));
    expect(ref.current).toHaveAttribute('type', 'email');
    expect(ref.current).toHaveAttribute('autocomplete', 'email');
    expect(ref.current).toHaveAttribute('aria-describedby', 'outside-hint');
    expect(container.firstElementChild).toHaveClass('cai-input-field', 'extra');
  });

  it('uses a given id, or a unique one', () => {
    render(
      <>
        <InputField label="First" id="first-name" />
        <InputField label="Second" />
        <InputField label="Third" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'First' })).toHaveAttribute('id', 'first-name');
    const second = screen.getByRole('textbox', { name: 'Second' }).id;
    const third = screen.getByRole('textbox', { name: 'Third' }).id;
    expect(second).not.toBe(third);
  });
});
