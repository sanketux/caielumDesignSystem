import { fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Breadcrumb, type BreadcrumbItem } from './Breadcrumb';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const trail: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Packages', href: '/packages' },
  { label: 'Kerala', href: '/packages/kerala' },
  { label: 'Munnar', href: '/packages/kerala/munnar' },
  { label: 'Kerala Backwaters & Hills Escape' },
];

const shown = () => screen.getAllByRole('listitem').map((li) => li.textContent);

describe('Breadcrumb', () => {
  it('is a named navigation list of links, ending with the current page', async () => {
    const { container } = render(<Breadcrumb items={trail.slice(0, 3).concat(trail[4]!)} />);
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav).toHaveClass('cai-breadcrumb');
    const list = within(nav).getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(list).toHaveClass('cai-breadcrumb__list');
    const links = within(list).getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Home', '/'],
      ['Packages', '/packages'],
      ['Kerala', '/packages/kerala'],
    ]);
    links.forEach((a) => expect(a).toHaveClass('cai-breadcrumb__link'));
    const current = screen.getByText('Kerala Backwaters & Hills Escape');
    expect(current.tagName).toBe('SPAN');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current).toHaveClass('cai-breadcrumb__current');
    await expectNoAxeViolations(container);
  });

  it('shows every level when the trail fits', () => {
    render(<Breadcrumb items={trail} maxItems={5} />);
    expect(shown()).toHaveLength(5);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('keeps the first level and the page when too long, with a button for the rest', async () => {
    const { container } = render(<Breadcrumb items={trail} maxItems={3} />);
    expect(shown()).toEqual(['Home', '…', 'Kerala Backwaters & Hills Escape']);
    const more = screen.getByRole('button', { name: 'Show 3 more levels' });
    expect(more).toHaveClass('cai-breadcrumb__more');
    // The hidden levels are in the markup, hidden, so they are not read either.
    expect(container.querySelectorAll('li[hidden]')).toHaveLength(3);
    await expectNoAxeViolations(container);
  });

  it('keeps maxItems - 2 levels before the page', () => {
    render(<Breadcrumb items={trail} maxItems={4} />);
    expect(shown()).toEqual(['Home', '…', 'Munnar', 'Kerala Backwaters & Hills Escape']);
    expect(screen.getByRole('button')).toHaveAccessibleName('Show 2 more levels');
  });

  it('says level for one hidden level', () => {
    render(<Breadcrumb items={trail.slice(2)} maxItems={2} />);
    expect(screen.getByRole('button')).toHaveAccessibleName('Show 1 more level');
  });

  it('shows the hidden levels when the ellipsis is pressed, moving focus to the first', () => {
    render(<Breadcrumb items={trail} maxItems={3} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('button')).toBeNull();
    expect(shown()).toEqual(trail.map((t) => t.label));
    expect(screen.getByRole('link', { name: 'Packages' })).toHaveFocus();
  });

  it('is a single link to the level above as a back link', async () => {
    const { container } = render(<Breadcrumb items={trail} variant="back" />);
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(nav).queryByRole('list')).toBeNull();
    const back = within(nav).getByRole('link', { name: 'Munnar' });
    expect(back).toHaveClass('cai-breadcrumb__back');
    expect(back).toHaveAttribute('href', '/packages/kerala/munnar');
    await expectNoAxeViolations(container);
  });

  it('renders nothing as a back link with no level above', () => {
    const { container } = render(<Breadcrumb items={[{ label: 'Home' }]} variant="back" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('takes another name, passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLElement>();
    render(<Breadcrumb ref={ref} items={trail} label="You are here" className="mine" data-x="1" />);
    expect(ref.current).toBe(screen.getByRole('navigation', { name: 'You are here' }));
    expect(ref.current).toHaveClass('cai-breadcrumb', 'mine');
    expect(ref.current).toHaveAttribute('data-x', '1');
  });
});
