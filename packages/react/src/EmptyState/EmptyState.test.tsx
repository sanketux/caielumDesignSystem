import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Button } from '../Button';
import { EmptyState } from './EmptyState';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const title = 'We can customise this trip for you';
const message = "Tell us where you want to go and we'll see what we can shape.";

describe('EmptyState', () => {
  it('is a region named by its title, with the message under it', async () => {
    const { container } = render(<EmptyState title={title} message={message} />);
    const region = screen.getByRole('region', { name: title });
    expect(region.tagName).toBe('SECTION');
    expect(region.className).toBe('cai-empty-state');
    const heading = screen.getByRole('heading', { level: 2, name: title });
    expect(heading).toHaveClass('cai-empty-state__title');
    expect(heading.parentElement).toHaveClass('cai-empty-state__copy');
    expect(screen.getByText(message)).toHaveClass('cai-empty-state__message');
    expect(region.querySelector('img')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('takes the heading level that fits the page', () => {
    render(<EmptyState title={title} headingLevel={3} />);
    expect(screen.getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
  });

  it('draws an illustration URL as decoration, with an empty alt', async () => {
    const { container } = render(
      <EmptyState title={title} illustration="/illustrations/no-packages.svg" />,
    );
    const img = container.querySelector('img')!;
    expect(img).toHaveClass('cai-empty-state__illustration');
    expect(img).toHaveAttribute('src', '/illustrations/no-packages.svg');
    expect(img).toHaveAttribute('alt', '');
    expect(img.nextElementSibling).toHaveClass('cai-empty-state__copy');
    await expectNoAxeViolations(container);
  });

  it('takes an illustration element, hidden from screen readers', () => {
    const { container } = render(
      <EmptyState title={title} illustration={<svg className="mine" viewBox="0 0 280 180" />} />,
    );
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveClass('cai-empty-state__illustration', 'mine');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('puts the action last, marked so it spans the width on a phone', async () => {
    const { container } = render(
      <EmptyState
        title={title}
        message={message}
        action={<Button className="mine">Ask us about this destination</Button>}
      />,
    );
    const button = screen.getByRole('button', { name: 'Ask us about this destination' });
    expect(button).toHaveClass('cai-button', 'mine', 'cai-empty-state__action');
    expect(button.previousElementSibling).toHaveClass('cai-empty-state__copy');
    await expectNoAxeViolations(container);
  });

  it('passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLElement>();
    render(<EmptyState ref={ref} title={title} className="mine" data-x="1" />);
    expect(ref.current).toHaveClass('cai-empty-state', 'mine');
    expect(ref.current).toHaveAttribute('data-x', '1');
  });
});
