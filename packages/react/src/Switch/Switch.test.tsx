import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from './Switch';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('Switch', () => {
  it('is a native checkbox with the switch role, named by its label', async () => {
    const { container } = render(<Switch label="This is my WhatsApp number" />);
    const toggle = screen.getByRole('switch', { name: 'This is my WhatsApp number' });
    expect(toggle).toHaveClass('cai-switch__input');
    expect(toggle).toHaveAttribute('type', 'checkbox');
    expect(toggle).not.toBeChecked();
    expect(container.firstElementChild?.tagName).toBe('LABEL');
    expect(container.querySelector('.cai-switch__track')).toHaveAttribute('aria-hidden', 'true');
    await expectNoAxeViolations(container);
  });

  it('turns on and off from the track, the label and the Space key', async () => {
    const onChange = vi.fn();
    const { container } = render(<Switch label="WhatsApp" onChange={onChange} />);
    const toggle = screen.getByRole('switch');
    await userEvent.tab();
    expect(toggle).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    await userEvent.click(screen.getByText('WhatsApp'));
    expect(toggle).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(3);
    await expectNoAxeViolations(container);
  });

  it('can be controlled', async () => {
    function Controlled() {
      const [on, setOn] = useState(true);
      return (
        <>
          <Switch label="WhatsApp" checked={on} onChange={(e) => setOn(e.target.checked)} />
          <output>{on ? 'on' : 'off'}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('switch')).toBeChecked();
    await userEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('status')).toHaveTextContent('off');
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('keeps a hidden label for screen readers', async () => {
    const { container } = render(<Switch label="Send updates on WhatsApp" hideLabel />);
    expect(screen.getByRole('switch', { name: 'Send updates on WhatsApp' })).toBeInTheDocument();
    expect(container.querySelector('.cai-switch__label')).toHaveClass('cai-switch__label--hidden');
    await expectNoAxeViolations(container);
  });

  it('cannot be changed when disabled, and keeps its setting', async () => {
    render(<Switch label="WhatsApp" disabled defaultChecked />);
    await userEvent.click(screen.getByText('WhatsApp'));
    expect(screen.getByRole('switch')).toBeChecked();
    expect(screen.getByRole('switch')).toBeDisabled();
  });

  it('submits its value with a form only while on', async () => {
    render(
      <form data-testid="form">
        <Switch label="WhatsApp" name="whatsapp" defaultChecked />
      </form>,
    );
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(new FormData(form).get('whatsapp')).toBe('on');
    await userEvent.click(screen.getByRole('switch'));
    expect(new FormData(form).get('whatsapp')).toBeNull();
  });

  it('passes native props to the input and classes to the label, and forwards the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Switch ref={ref} label="WhatsApp" className="extra" aria-describedby="hint" value="yes" />,
    );
    expect(ref.current).toBe(screen.getByRole('switch'));
    expect(ref.current).toHaveAttribute('aria-describedby', 'hint');
    expect(ref.current).toHaveAttribute('value', 'yes');
    expect(container.firstElementChild).toHaveClass('cai-switch', 'extra');
  });
});
