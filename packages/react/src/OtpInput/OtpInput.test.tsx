import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { OtpInput } from './OtpInput';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const PROMPT = 'Enter the code sent to +91 98220 00000.';
const boxes = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('.cai-otp__box'));
const shown = (container: HTMLElement) => boxes(container).map((b) => b.textContent);

describe('OtpInput', () => {
  it('is one text field for a one-time code, named by its prompt, over six hidden boxes', async () => {
    const { container } = render(
      <OtpInput
        prompt={PROMPT}
        onChangeNumber={() => {}}
        message="Six digits"
        countdown="Resend in 23s"
      />,
    );
    const input = screen.getByRole('textbox', { name: PROMPT });
    expect(input).toHaveClass('cai-otp__input');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    expect(input).toHaveAttribute('inputmode', 'numeric');
    expect(input).toHaveAttribute('maxlength', '6');
    expect(input).toHaveAttribute('pattern', '[0-9]{6}');
    expect(input).toHaveAccessibleDescription('Six digits');
    expect(container.querySelector('.cai-otp__boxes')).toHaveAttribute('aria-hidden', 'true');
    expect(boxes(container)).toHaveLength(6);
    expect(boxes(container)[0]).toHaveClass('cai-otp__box--active');
    expect(screen.getByRole('button', { name: 'Change' })).toHaveAccessibleDescription(PROMPT);
    expect(screen.getByText('Resend in 23s')).toHaveClass('cai-otp__countdown');
    await expectNoAxeViolations(container);
  });

  it('is named by its label when there is no prompt', () => {
    render(<OtpInput />);
    expect(screen.getByRole('textbox', { name: 'Verification code' })).toBeInTheDocument();
  });

  it('puts one digit in each box as they are typed, and drops anything else', async () => {
    const onChange = vi.fn();
    const { container } = render(<OtpInput label="Code" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), '4a8 2');
    expect(screen.getByRole('textbox')).toHaveValue('482');
    expect(shown(container)).toEqual(['4', '8', '2', '', '', '']);
    expect(onChange).toHaveBeenLastCalledWith('482');
    const [a, b, c, d] = boxes(container);
    expect(a).toHaveClass('cai-otp__box--filled');
    expect(c).toHaveClass('cai-otp__box--filled');
    expect(d).toHaveClass('cai-otp__box--active');
    expect(d).not.toHaveClass('cai-otp__box--filled');
    expect(b).not.toHaveClass('cai-otp__box--active');
  });

  it('takes the last digit off with Backspace', async () => {
    const { container } = render(<OtpInput label="Code" defaultValue="4829" />);
    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.keyboard('{Backspace}');
    expect(shown(container)).toEqual(['4', '8', '2', '', '', '']);
    expect(boxes(container)[3]).toHaveClass('cai-otp__box--active');
  });

  it('spreads a pasted code across every box and reports it complete', async () => {
    const onComplete = vi.fn();
    const { container } = render(
      <OtpInput label="Code" defaultValue="11" onComplete={onComplete} />,
    );
    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.paste('482 913');
    expect(shown(container)).toEqual(['4', '8', '2', '9', '1', '3']);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('482913');
    // Full: the last box stays active.
    expect(boxes(container)[5]).toHaveClass('cai-otp__box--active');
  });

  it('adds a short paste to what is there', async () => {
    const { container } = render(<OtpInput label="Code" defaultValue="48" />);
    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.paste('29');
    expect(shown(container)).toEqual(['4', '8', '2', '9', '', '']);
  });

  it('calls onComplete once the last digit is typed', async () => {
    const onComplete = vi.fn();
    render(<OtpInput label="Code" length={4} onComplete={onComplete} />);
    await userEvent.type(screen.getByRole('textbox'), '12345');
    expect(screen.getByRole('textbox')).toHaveValue('1234');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('follows a value you control', async () => {
    function Controlled() {
      const [code, setCode] = useState('');
      return (
        <>
          <OtpInput label="Code" value={code} onChange={setCode} />
          <button type="button" onClick={() => setCode('')}>
            Clear
          </button>
        </>
      );
    }
    const { container } = render(<Controlled />);
    await userEvent.type(screen.getByRole('textbox'), '77');
    expect(shown(container).slice(0, 2)).toEqual(['7', '7']);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('shows an error on the field and in the message, with the resend link', async () => {
    const onResend = vi.fn();
    const { container } = render(
      <OtpInput
        label="Code"
        defaultValue="482913"
        status="error"
        message="That code is not right. Check it, or send a new one."
        countdown="Resend in 23s"
        onResend={onResend}
      />,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      'That code is not right. Check it, or send a new one.',
    );
    expect(input).not.toHaveAttribute('readonly');
    await userEvent.click(screen.getByRole('button', { name: 'Resend code' }));
    expect(onResend).toHaveBeenCalledTimes(1);
    await expectNoAxeViolations(container);
  });

  it('is read-only with a spinner while verifying, and read-only once it succeeds', () => {
    const { container, rerender } = render(
      <OtpInput
        label="Code"
        defaultValue="482913"
        status="verifying"
        message="Checking the code"
      />,
    );
    expect(container.firstElementChild).toHaveClass('cai-otp', 'cai-otp--verifying');
    expect(screen.getByRole('textbox')).toHaveAttribute('readonly');
    const message = container.querySelector('.cai-otp__message')!;
    expect(message).toHaveAttribute('aria-live', 'polite');
    expect(message.querySelector('.cai-otp__spinner')).toHaveAttribute('aria-hidden', 'true');
    rerender(<OtpInput label="Code" defaultValue="482913" status="success" message="Verified" />);
    expect(container.firstElementChild).toHaveClass('cai-otp--success');
    expect(screen.getByRole('textbox')).toHaveAttribute('readonly');
    // The spinner stays in the message line; the stylesheet hides it outside verifying.
    expect(container.querySelector('.cai-otp--verifying')).toBeNull();
  });

  it('ignores a paste while read-only or disabled', async () => {
    const onChange = vi.fn();
    render(<OtpInput label="Code" status="verifying" onChange={onChange} />);
    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.paste('123456');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('can be disabled', () => {
    render(<OtpInput label="Code" disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('keeps an empty message line unless told not to', () => {
    const { container, rerender } = render(<OtpInput label="Code" />);
    expect(container.querySelector('.cai-otp__message')!.textContent).toBe('');
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
    rerender(<OtpInput label="Code" showMessage={false} />);
    expect(container.querySelector('.cai-otp__message')).toBeNull();
  });

  it('calls Change, passes other props to the input and forwards the ref', async () => {
    const ref = createRef<HTMLInputElement>();
    const onChangeNumber = vi.fn();
    render(
      <OtpInput
        ref={ref}
        prompt={PROMPT}
        onChangeNumber={onChangeNumber}
        name="otp"
        className="mine"
        aria-describedby="elsewhere"
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Change' }));
    expect(onChangeNumber).toHaveBeenCalledTimes(1);
    expect(ref.current).toBe(screen.getByRole('textbox'));
    expect(ref.current).toHaveAttribute('name', 'otp');
    expect(ref.current).toHaveAttribute('aria-describedby', 'elsewhere');
    expect(ref.current!.closest('.cai-otp')).toHaveClass('mine');
  });
});
