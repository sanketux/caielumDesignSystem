import { fireEvent, render } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Scrim } from './Scrim';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const scrimIn = (container: HTMLElement) => container.querySelector<HTMLElement>('.cai-scrim')!;

describe('Scrim', () => {
  it('is a showing layer, hidden from screen readers', async () => {
    const { container } = render(<Scrim />);
    const scrim = scrimIn(container);
    expect(scrim.tagName).toBe('DIV');
    expect(scrim.className).toBe('cai-scrim');
    expect(scrim).toHaveAttribute('aria-hidden', 'true');
    expect(scrim).not.toHaveAttribute('hidden');
    expect(scrim).toBeEmptyDOMElement();
    await expectNoAxeViolations(container);
  });

  it('stays in the page while closed, hidden, so it can fade out', () => {
    const { container, rerender } = render(<Scrim open={false} />);
    expect(scrimIn(container)).toHaveAttribute('hidden');
    rerender(<Scrim open />);
    expect(scrimIn(container)).not.toHaveAttribute('hidden');
  });

  it('calls onDismiss when clicked', () => {
    const onDismiss = vi.fn();
    const { container } = render(<Scrim onDismiss={onDismiss} />);
    fireEvent.click(scrimIn(container));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('lets an onClick that prevents the default keep the surface open', () => {
    const onDismiss = vi.fn();
    const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    const { container } = render(<Scrim onClick={onClick} onDismiss={onDismiss} />);
    fireEvent.click(scrimIn(container));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Scrim ref={ref} className="mine" data-x="1" style={{ zIndex: 40 }} />);
    expect(ref.current).toHaveClass('cai-scrim', 'mine');
    expect(ref.current).toHaveAttribute('data-x', '1');
    expect(ref.current!.style.zIndex).toBe('40');
  });
});
