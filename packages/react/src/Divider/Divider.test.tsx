import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Divider } from './Divider';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('Divider', () => {
  it('is a horizontal separator, an <hr>', async () => {
    const { container } = render(<Divider />);
    const rule = screen.getByRole('separator');
    expect(rule.tagName).toBe('HR');
    expect(rule.className).toBe('cai-divider');
    expect(rule).not.toHaveAttribute('aria-orientation');
    await expectNoAxeViolations(container);
  });

  it('is dashed', () => {
    render(<Divider variant="dashed" />);
    expect(screen.getByRole('separator')).toHaveClass('cai-divider', 'cai-divider--dashed');
  });

  it('is vertical, and says so', async () => {
    const { container } = render(
      <div style={{ display: 'flex' }}>
        <span>Kochi</span>
        <Divider orientation="vertical" variant="dashed" />
        <span>Munnar</span>
      </div>,
    );
    const rule = screen.getByRole('separator');
    expect(rule).toHaveClass('cai-divider--vertical', 'cai-divider--dashed');
    expect(rule).toHaveAttribute('aria-orientation', 'vertical');
    await expectNoAxeViolations(container);
  });

  it('with a label, is text between two rules that is read out', async () => {
    const { container } = render(<Divider label="or" />);
    expect(screen.queryByRole('separator')).toBeNull();
    const divider = container.firstElementChild!;
    expect(divider.tagName).toBe('DIV');
    expect(divider).toHaveClass('cai-divider', 'cai-divider--label');
    const label = screen.getByText('or');
    expect(label).toHaveClass('cai-divider__label');
    expect(label.parentElement).toBe(divider);
    await expectNoAxeViolations(container);
  });

  it('combines a label with vertical and dashed', () => {
    const { container } = render(<Divider label="or" orientation="vertical" variant="dashed" />);
    expect(container.firstElementChild).toHaveClass(
      'cai-divider',
      'cai-divider--label',
      'cai-divider--vertical',
      'cai-divider--dashed',
    );
    expect(container.firstElementChild).not.toHaveAttribute('aria-orientation');
  });

  it('can be only decoration', () => {
    render(<Divider role="none" />);
    expect(screen.queryByRole('separator')).toBeNull();
  });

  it('passes other props through and forwards the ref', () => {
    const hr = createRef<HTMLElement>();
    const div = createRef<HTMLElement>();
    render(
      <>
        <Divider ref={hr} className="mine" data-x="1" />
        <Divider ref={div} label="or" className="mine" />
      </>,
    );
    expect(hr.current!.tagName).toBe('HR');
    expect(hr.current).toHaveClass('cai-divider', 'mine');
    expect(hr.current).toHaveAttribute('data-x', '1');
    expect(div.current!.tagName).toBe('DIV');
  });
});
