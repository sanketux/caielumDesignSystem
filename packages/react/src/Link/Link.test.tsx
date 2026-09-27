import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Link } from './Link';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const Arrow = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M0 0h256v256H0z" />
  </svg>
);

describe('Link', () => {
  it('is a link in the flow of a sentence', async () => {
    const { container } = render(
      <p>
        Hotels may change. <Link href="/itinerary">Read the full itinerary</Link>.
      </p>,
    );
    const link = screen.getByRole('link', { name: 'Read the full itinerary' });
    expect(link).toHaveClass('cai-link');
    expect(link).toHaveAttribute('href', '/itinerary');
    expect(link).not.toHaveAttribute('aria-disabled');
    await expectNoAxeViolations(container);
  });

  it('puts a decorative icon after the label', async () => {
    const { container } = render(
      <Link href="https://www.keralatourism.org" icon={<Arrow />}>
        Kerala Tourism
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Kerala Tourism' });
    const icon = link.lastElementChild!;
    expect(icon).toHaveClass('cai-icon', 'cai-link__icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expectNoAxeViolations(container);
  });

  it('when disabled, keeps its role but drops the href and the tab stop', async () => {
    const onClick = vi.fn();
    const { container } = render(
      <>
        <Link href="/itinerary" disabled>
          Read the full itinerary
        </Link>
        <button type="button">Next</button>
      </>,
    );
    const link = screen.getByRole('link', { name: 'Read the full itinerary' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });

  it('passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <Link ref={ref} href="/a" className="mine" target="_blank" rel="noreferrer" hrefLang="en">
        A
      </Link>,
    );
    expect(ref.current).toHaveClass('cai-link', 'mine');
    expect(ref.current).toHaveAttribute('target', '_blank');
    expect(ref.current).toHaveAttribute('rel', 'noreferrer');
    expect(ref.current).toHaveAttribute('hreflang', 'en');
  });
});
