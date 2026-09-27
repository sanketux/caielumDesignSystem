import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Badge, type BadgeIntent } from './Badge';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const Star = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M0 0h256v256H0z" />
  </svg>
);

describe('Badge', () => {
  it('is a neutral label by default, with no role and nothing to press', async () => {
    const { container } = render(<Badge>Draft</Badge>);
    const badge = container.firstElementChild!;
    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveClass('cai-badge');
    expect(badge.className).toBe('cai-badge');
    expect(badge).not.toHaveAttribute('role');
    expect(badge).not.toHaveAttribute('tabindex');
    expect(screen.getByText('Draft')).toHaveClass('cai-badge__label');
    await expectNoAxeViolations(container);
  });

  it.each<BadgeIntent>(['info', 'positive', 'notice', 'promotional'])(
    'takes the %s intent',
    (intent) => {
      const { container } = render(<Badge intent={intent}>Label</Badge>);
      expect(container.firstElementChild).toHaveClass('cai-badge', `cai-badge--${intent}`);
    },
  );

  it('draws a decorative icon before the label', async () => {
    const { container } = render(
      <Badge intent="promotional" icon={<Star />}>
        Best seller
      </Badge>,
    );
    const icon = container.querySelector('.cai-badge__icon')!;
    expect(icon).toHaveClass('cai-icon');
    expect(icon).not.toHaveClass('cai-icon--sm');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.nextElementSibling).toHaveClass('cai-badge__label');
    expect(container.firstElementChild).toHaveTextContent('Best seller');
    await expectNoAxeViolations(container);
  });

  it('passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Badge ref={ref} className="mine" title="Confirmed on 4 Oct" data-x="1">
        Confirmed
      </Badge>,
    );
    expect(ref.current).toHaveClass('cai-badge', 'mine');
    expect(ref.current).toHaveAttribute('title', 'Confirmed on 4 Oct');
    expect(ref.current).toHaveAttribute('data-x', '1');
  });
});
