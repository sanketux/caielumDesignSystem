import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Chip } from './Chip';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const Pin = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M0 0h256v256H0z" />
  </svg>
);

describe('Chip', () => {
  it('is a toggle button, off by default, that turns on and off when tapped', async () => {
    const onSelectedChange = vi.fn();
    const { container } = render(<Chip onSelectedChange={onSelectedChange}>Beaches</Chip>);
    const chip = screen.getByRole('button', { name: 'Beaches' });
    expect(chip).toHaveClass('cai-chip');
    expect(chip).toHaveAttribute('type', 'button');
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    await expectNoAxeViolations(container);
    await userEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(onSelectedChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(onSelectedChange).toHaveBeenLastCalledWith(false);
  });

  it('toggles from the keyboard', async () => {
    render(<Chip defaultSelected>Hills</Chip>);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Hills' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('follows a value you control, such as one chip at a time', async () => {
    function OneAtATime() {
      const [pick, setPick] = useState('beaches');
      return (
        <div role="group" aria-label="Theme">
          {['beaches', 'hills'].map((theme) => (
            <Chip
              key={theme}
              selected={pick === theme}
              onSelectedChange={(on) => on && setPick(theme)}
            >
              {theme}
            </Chip>
          ))}
        </div>
      );
    }
    render(<OneAtATime />);
    await userEvent.click(screen.getByRole('button', { name: 'hills' }));
    expect(screen.getByRole('button', { name: 'hills' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'beaches' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    // Tapping the chosen one again leaves it chosen: the page decided so.
    await userEvent.click(screen.getByRole('button', { name: 'hills' }));
    expect(screen.getByRole('button', { name: 'hills' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('draws a decorative icon before the label', async () => {
    const { container } = render(<Chip icon={<Pin />}>Near me</Chip>);
    const icon = container.querySelector('.cai-chip__icon')!;
    expect(icon).toHaveClass('cai-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.nextElementSibling).toHaveClass('cai-chip__label');
    expect(screen.getByRole('button', { name: 'Near me' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('cannot be toggled when disabled, and keeps its selection', async () => {
    const onSelectedChange = vi.fn();
    render(
      <Chip disabled defaultSelected onSelectedChange={onSelectedChange}>
        Deserts
      </Chip>,
    );
    const chip = screen.getByRole('button', { name: 'Deserts' });
    expect(chip).toBeDisabled();
    await userEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(onSelectedChange).not.toHaveBeenCalled();
  });

  it('lets onClick cancel the toggle, passes other props and forwards the ref', async () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Chip
        ref={ref}
        className="mine"
        name="theme"
        value="hills"
        onClick={(e) => e.preventDefault()}
      >
        Hills
      </Chip>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(ref.current).toHaveAttribute('aria-pressed', 'false');
    expect(ref.current).toHaveClass('cai-chip', 'mine');
    expect(ref.current).toHaveAttribute('value', 'hills');
  });
});
