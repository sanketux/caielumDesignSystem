import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AppHeader } from './AppHeader';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const Glyph = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M0 0h256v256H0z" />
  </svg>
);

describe('AppHeader', () => {
  it('is a banner with back, the title as the main heading, an action and an icon', async () => {
    const onBack = vi.fn();
    const onShare = vi.fn();
    const onSearch = vi.fn();
    const { container } = render(
      <AppHeader
        title="Kerala backwaters"
        onBack={onBack}
        action={{ label: 'Share', onClick: onShare }}
        icons={[{ icon: <Glyph />, label: 'Search', onClick: onSearch }]}
      />,
    );
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('cai-app-header');
    expect(
      within(header).getByRole('heading', { level: 1, name: 'Kerala backwaters' }),
    ).toHaveClass('cai-app-header__title');
    const buttons = within(header).getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual([
      'Back',
      'Share',
      'Search',
    ]);
    expect(screen.getByRole('button', { name: 'Share' })).toHaveClass(
      'cai-button',
      'cai-button--tertiary',
      'cai-button--sm',
    );
    for (const name of ['Back', 'Search']) {
      const button = screen.getByRole('button', { name });
      expect(button).toHaveClass('cai-app-header__icon-button');
      expect(button.firstElementChild).toHaveClass('cai-icon', 'cai-icon--lg');
      expect(button.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    }
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onShare).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledTimes(1);
    await expectNoAxeViolations(container);
  });

  it('shows no back button without onBack, and no actions box without actions', () => {
    const { container } = render(<AppHeader title="Trips" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('.cai-app-header__actions')).toBeNull();
  });

  it('takes two trailing icons, in order', () => {
    render(
      <AppHeader
        title="Trips"
        icons={[
          { icon: <Glyph />, label: 'Search' },
          { icon: <Glyph />, label: 'Menu' },
        ]}
      />,
    );
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
      'Search',
      'Menu',
    ]);
  });

  it('shows the logo in place of the title, and never a back button', async () => {
    const { container } = render(
      <AppHeader
        logo={
          <a href="/" aria-label="Caielum, home">
            <img src="/logo.png" alt="" />
          </a>
        }
        title="Ignored"
        onBack={() => {}}
        icons={[{ icon: <Glyph />, label: 'Menu' }]}
      />,
    );
    expect(container.querySelector('.cai-app-header__logo')).toContainElement(
      screen.getByRole('link', { name: 'Caielum, home' }),
    );
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('can use another heading level, a back label, elevation and sticky', () => {
    const ref = createRef<HTMLElement>();
    render(
      <AppHeader
        ref={ref}
        title="Payment"
        titleAs="h2"
        onBack={() => {}}
        backLabel="Back to the trip"
        elevated
        sticky
        className="mine"
        data-x="1"
      />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Payment' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to the trip' })).toBeInTheDocument();
    expect(ref.current).toHaveClass(
      'cai-app-header',
      'cai-app-header--elevated',
      'cai-app-header--sticky',
      'mine',
    );
    expect(ref.current).toHaveAttribute('data-x', '1');
  });
});
