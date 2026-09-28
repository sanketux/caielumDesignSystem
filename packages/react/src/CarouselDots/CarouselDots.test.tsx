import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { CarouselDots } from './CarouselDots';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const dots = (row: HTMLElement) => Array.from(row.querySelectorAll('.cai-carousel-dots__dot'));
const activeIndex = (row: HTMLElement) =>
  dots(row).findIndex((d) => d.classList.contains('cai-carousel-dots__dot--active'));

describe('CarouselDots', () => {
  it('is one image of six dots, named by the slide showing', async () => {
    const { container } = render(<CarouselDots active={2} />);
    const row = screen.getByRole('img', { name: 'Slide 2 of 6' });
    expect(row.className).toBe('cai-carousel-dots');
    expect(dots(row)).toHaveLength(6);
    expect(activeIndex(row)).toBe(1);
    expect(row.querySelectorAll('.cai-carousel-dots__dot--active')).toHaveLength(1);
    await expectNoAxeViolations(container);
  });

  it.each([1, 3, 6])('marks dot %i as active', (active) => {
    render(<CarouselDots active={active} />);
    expect(activeIndex(screen.getByRole('img'))).toBe(active - 1);
  });

  it('takes another count', () => {
    render(<CarouselDots active={3} count={4} />);
    const row = screen.getByRole('img', { name: 'Slide 3 of 4' });
    expect(dots(row)).toHaveLength(4);
  });

  it('keeps the active slide to whole slides between 1 and the count', () => {
    const { rerender } = render(<CarouselDots active={9} />);
    const row = screen.getByRole('img');
    expect(row).toHaveAccessibleName('Slide 6 of 6');
    expect(activeIndex(row)).toBe(5);

    rerender(<CarouselDots active={0} />);
    expect(row).toHaveAccessibleName('Slide 1 of 6');
    expect(activeIndex(row)).toBe(0);

    rerender(<CarouselDots active={2.6} />);
    expect(row).toHaveAccessibleName('Slide 3 of 6');
  });

  it('says its own words, and passes other props and the ref through', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <CarouselDots
        ref={ref}
        active={4}
        label="Photo 4 of 6: the houseboat"
        className="extra"
        data-test="dots"
      />,
    );
    const row = screen.getByRole('img', { name: 'Photo 4 of 6: the houseboat' });
    expect(row).toBe(ref.current);
    expect(row.className).toBe('cai-carousel-dots extra');
    expect(row).toHaveAttribute('data-test', 'dots');
  });
});
