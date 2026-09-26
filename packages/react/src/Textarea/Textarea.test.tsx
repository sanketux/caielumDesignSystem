import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Textarea } from './Textarea';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('Textarea', () => {
  it('names the textarea with its label', async () => {
    const { container } = render(<Textarea label="Special requests" />);
    const field = screen.getByRole('textbox', { name: 'Special requests' });
    expect(field.tagName).toBe('TEXTAREA');
    expect(field).toHaveClass('cai-textarea__field');
    expect(container.firstElementChild).toHaveClass('cai-textarea');
    await expectNoAxeViolations(container);
  });

  it('keeps a hidden label available to screen readers', () => {
    render(<Textarea label="Message" hideLabel />);
    const field = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' });
    expect(field.labels?.[0]).toHaveClass('cai-textarea__label--hidden');
  });

  it('describes the textarea with its helper text', async () => {
    const { container } = render(
      <Textarea label="Special requests" helperText="Anything that would help us plan." />,
    );
    const field = screen.getByRole('textbox');
    expect(field).toHaveAccessibleDescription('Anything that would help us plan.');
    expect(field).not.toHaveAttribute('aria-invalid');
    await expectNoAxeViolations(container);
  });

  it('shows an error in place of the helper text and marks the textarea invalid', async () => {
    const { container } = render(
      <Textarea
        label="Your trip"
        helperText="Where and when you would like to go."
        error="Tell us a little about your trip."
      />,
    );
    const field = screen.getByRole('textbox');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Tell us a little about your trip.');
    expect(screen.queryByText('Where and when you would like to go.')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('keeps an empty message line by default, so an error does not move the form', () => {
    const { container } = render(<Textarea label="Notes" />);
    expect(container.querySelector('.cai-textarea__message')).toBeEmptyDOMElement();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('drops the message line when asked, if there is nothing to say', () => {
    const { container } = render(<Textarea label="Notes" showMessage={false} />);
    expect(container.querySelector('.cai-textarea__message')).toBeNull();
  });

  it('marks required fields natively, with a visual asterisk hidden from screen readers', async () => {
    const { container } = render(<Textarea label="Your trip" required />);
    expect(screen.getByRole('textbox', { name: 'Your trip' })).toBeRequired();
    expect(container.querySelector('.cai-textarea__required')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expectNoAxeViolations(container);
  });

  it('takes several lines of typing and calls onChange', async () => {
    const onChange = vi.fn();
    render(<Textarea label="Special requests" onChange={onChange} />);
    const field = screen.getByRole('textbox');
    await userEvent.type(field, 'Veg{Enter}Wheelchair');
    expect(field).toHaveValue('Veg\nWheelchair');
    expect(onChange).toHaveBeenCalledTimes(14);
  });

  it('is skipped by Tab and ignores typing when disabled', async () => {
    const { container } = render(
      <>
        <Textarea label="Notes" disabled defaultValue="Sent on 12 March" />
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
      <Textarea label="Your request" readOnly value="Two rooms, one with a cot." />,
    );
    await userEvent.tab();
    const field = screen.getByRole('textbox');
    expect(field).toHaveFocus();
    await userEvent.type(field, 'x');
    expect(field).toHaveValue('Two rooms, one with a cot.');
    await expectNoAxeViolations(container);
  });

  it('passes native props to the textarea and classes to the wrapper, and forwards the ref', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { container } = render(
      <Textarea
        ref={ref}
        label="Special requests"
        name="requests"
        rows={6}
        placeholder="Dietary needs, mobility, dates you cannot move"
        className="extra"
        helperText="Optional."
        aria-describedby="outside-hint"
      />,
    );
    expect(ref.current).toBe(screen.getByRole('textbox'));
    expect(ref.current).toHaveAttribute('name', 'requests');
    expect(ref.current).toHaveAttribute('rows', '6');
    expect(ref.current?.getAttribute('aria-describedby')).toMatch(/-message outside-hint$/);
    expect(container.firstElementChild).toHaveClass('cai-textarea', 'extra');
  });

  it('uses a given id, or a unique one', () => {
    render(
      <>
        <Textarea label="First" id="first-notes" />
        <Textarea label="Second" />
        <Textarea label="Third" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'First' })).toHaveAttribute('id', 'first-notes');
    const second = screen.getByRole('textbox', { name: 'Second' }).id;
    const third = screen.getByRole('textbox', { name: 'Third' }).id;
    expect(second).not.toBe(third);
  });
});
