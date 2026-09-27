import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Tooltip, type TooltipPlacement } from './Tooltip';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('Tooltip', () => {
  it('describes its trigger, on top by default', async () => {
    const { container } = render(
      <Tooltip label="Same category or better">
        <button type="button">Hotel or similar</button>
      </Tooltip>,
    );
    const anchor = container.firstElementChild!;
    expect(anchor.className).toBe('cai-tooltip-anchor');
    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(tip.className).toBe('cai-tooltip');
    expect(tip).toHaveTextContent('Same category or better');
    const trigger = screen.getByRole('button', { name: 'Hotel or similar' });
    expect(trigger).toHaveAttribute('aria-describedby', tip.id);
    expect(trigger).toHaveAccessibleDescription('Same category or better');
    expect(trigger.nextElementSibling).toBe(tip);
    await expectNoAxeViolations(container);
  });

  it.each<TooltipPlacement>(['bottom', 'left', 'right'])('takes the %s placement', (placement) => {
    render(
      <Tooltip label="Tip" placement={placement}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveClass(
      'cai-tooltip',
      `cai-tooltip--${placement}`,
    );
  });

  it('keeps a description the trigger already has', () => {
    render(
      <>
        <p id="note">Taxes included.</p>
        <Tooltip label="Tip">
          <button type="button" aria-describedby="note">
            Price
          </button>
        </Tooltip>
      </>,
    );
    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(screen.getByRole('button')).toHaveAttribute('aria-describedby', `note ${tip.id}`);
  });

  it('hides on Escape until the pointer leaves', () => {
    const { container } = render(
      <Tooltip label="Tip">
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    const anchor = container.firstElementChild!;
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(anchor).not.toHaveClass('cai-tooltip-anchor--dismissed');

    fireEvent.mouseEnter(anchor);
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(anchor).not.toHaveClass('cai-tooltip-anchor--dismissed');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(anchor).toHaveClass('cai-tooltip-anchor--dismissed');
    fireEvent.mouseLeave(anchor);
    expect(anchor).not.toHaveClass('cai-tooltip-anchor--dismissed');
  });

  it('hides on Escape until focus moves', () => {
    const { container } = render(
      <Tooltip label="Tip">
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    const anchor = container.firstElementChild!;
    const trigger = screen.getByRole('button');
    fireEvent.focus(trigger);
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(anchor).toHaveClass('cai-tooltip-anchor--dismissed');
    fireEvent.blur(trigger);
    expect(anchor).not.toHaveClass('cai-tooltip-anchor--dismissed');
  });

  it('passes other props through, calls its handlers and forwards the ref', () => {
    const ref = createRef<HTMLSpanElement>();
    let entered = 0;
    render(
      <Tooltip
        ref={ref}
        label="Tip"
        className="mine"
        data-x="1"
        onMouseEnter={() => (entered += 1)}
      >
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    expect(ref.current).toHaveClass('cai-tooltip-anchor', 'mine');
    expect(ref.current).toHaveAttribute('data-x', '1');
    fireEvent.mouseEnter(ref.current!);
    expect(entered).toBe(1);
  });
});
