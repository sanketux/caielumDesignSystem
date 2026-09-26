import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { IconButton } from './IconButton';

const Arrow = () => <svg data-testid="icon" viewBox="0 0 16 16" />;

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('Button', () => {
  it('renders a native button that does not submit forms by default', () => {
    render(<Button>Continue</Button>);
    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('defaults to the primary intent at md size', () => {
    render(<Button>Continue</Button>);
    expect(screen.getByRole('button')).toHaveClass(
      'cai-button',
      'cai-button--primary',
      'cai-button--md',
    );
  });

  it('applies intent and size classes and keeps custom classes', () => {
    render(
      <Button intent="destructive" size="xs" className="extra">
        Delete
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveClass(
      'cai-button--destructive',
      'cai-button--xs',
      'extra',
    );
  });

  it('calls onClick from pointer and keyboard', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Continue</Button>);
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('leaves the tab order and ignores clicks when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Continue
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await user.tab();
    expect(button).not.toHaveFocus();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps focus but ignores clicks while loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('does not submit its form while loading', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
        <Button type="submit" loading>
          Send
        </Button>
      </form>,
    );
    await user.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows the spinner in place of the leading icon while loading', () => {
    const { container, rerender } = render(<Button iconLeft={<Arrow />}>Send</Button>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    rerender(
      <Button iconLeft={<Arrow />} loading>
        Send
      </Button>,
    );
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
    expect(container.querySelector('.cai-button__spinner')).toHaveAttribute('aria-hidden', 'true');
  });

  it('hides decorative icons from assistive technology', () => {
    render(
      <Button iconLeft={<Arrow />} iconRight={<Arrow />}>
        Next
      </Button>,
    );
    for (const icon of screen.getAllByTestId('icon')) {
      expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true');
    }
    expect(screen.getByRole('button')).toHaveAccessibleName('Next');
  });

  it('forwards its ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Continue</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('has no automatically detectable accessibility issues', async () => {
    const { container } = render(
      <div>
        <Button>Primary</Button>
        <Button intent="secondary" iconLeft={<Arrow />}>
          Secondary
        </Button>
        <Button intent="tertiary" disabled>
          Tertiary
        </Button>
        <Button intent="destructive" loading>
          Deleting
        </Button>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});

describe('IconButton', () => {
  it('is named by its aria-label and renders a square button', () => {
    render(<IconButton icon={<Arrow />} aria-label="Next photo" size="lg" />);
    const button = screen.getByRole('button', { name: 'Next photo' });
    expect(button).toHaveClass('cai-button--icon-only', 'cai-button--lg');
  });

  it('swaps the icon for the spinner while loading', () => {
    render(<IconButton icon={<Arrow />} aria-label="Refresh" loading />);
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh' })).toHaveAttribute('aria-busy', 'true');
  });

  it('has no automatically detectable accessibility issues', async () => {
    const { container } = render(
      <div>
        <IconButton icon={<Arrow />} aria-label="Next" />
        <IconButton icon={<Arrow />} aria-label="Previous" intent="secondary" disabled />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
