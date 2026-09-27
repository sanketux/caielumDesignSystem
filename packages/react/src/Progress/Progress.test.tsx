import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Progress } from './Progress';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const fill = (bar: HTMLElement) => bar.querySelector<HTMLElement>('.cai-progress__fill')!;

describe('Progress', () => {
  it('is a named progress bar, eight steps long, saying which step it is on', async () => {
    const { container } = render(<Progress label="Trip builder" value={3} />);
    const bar = screen.getByRole('progressbar', { name: 'Trip builder' });
    expect(bar.className).toBe('cai-progress');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '8');
    expect(bar).toHaveAttribute('aria-valuenow', '3');
    expect(bar).toHaveAttribute('aria-valuetext', 'Step 3 of 8');
    expect(bar).not.toHaveAttribute('style');
    await expectNoAxeViolations(container);
  });

  it.each([
    [0, '0%'],
    [1, '12.5%'],
    [3, '37.5%'],
    [8, '100%'],
  ])('fills %i of 8 steps as %s of the width', (value, width) => {
    render(<Progress label="Trip builder" value={value} />);
    expect(fill(screen.getByRole('progressbar')).style.inlineSize).toBe(width);
  });

  it('keeps the value to whole steps between 0 and the count', () => {
    const { rerender } = render(<Progress label="Trip builder" value={11} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '8');
    expect(fill(bar).style.inlineSize).toBe('100%');

    rerender(<Progress label="Trip builder" value={-2} />);
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(fill(bar).style.inlineSize).toBe('0%');

    rerender(<Progress label="Trip builder" value={2.6} />);
    expect(bar).toHaveAttribute('aria-valuenow', '3');
  });

  it('takes another count, setting it on the bar for the segments', () => {
    render(<Progress label="Checkout" value={1} steps={3} style={{ marginBlock: 8 }} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuemax', '3');
    expect(bar).toHaveAttribute('aria-valuetext', 'Step 1 of 3');
    expect(bar.style.getPropertyValue('--cai-progress-steps')).toBe('3');
    expect(bar.style.marginBlock).toBe('8px');
    expect(fill(bar).style.inlineSize).toBe('33.333%');
  });

  it('says the value in other words when given them', () => {
    render(<Progress label="Trip builder" value={5} valueText="Question 5 of 8: budget" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Question 5 of 8: budget',
    );
  });

  it('passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Progress ref={ref} label="Trip builder" value={2} className="mine" data-x="1" />);
    expect(ref.current).toHaveClass('cai-progress', 'mine');
    expect(ref.current).toHaveAttribute('data-x', '1');
    expect(ref.current).toHaveAttribute('role', 'progressbar');
  });
});
