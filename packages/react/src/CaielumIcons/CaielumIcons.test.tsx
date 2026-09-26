import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { CaielumIcons } from './CaielumIcons';

const Glyph = () => <svg data-testid="glyph" viewBox="0 0 256 256" />;

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('CaielumIcons', () => {
  it('wraps the glyph at xs by default, hidden from assistive technology', () => {
    const { container } = render(<CaielumIcons glyph={<Glyph />} />);
    const icon = container.firstElementChild!;
    expect(icon.tagName).toBe('SPAN');
    expect(icon).toHaveClass('cai-icon');
    expect(icon.className).toBe('cai-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('glyph').parentElement).toBe(icon);
  });

  it.each(['sm', 'md', 'lg'] as const)('applies the %s size class', (size) => {
    const { container } = render(<CaielumIcons glyph={<Glyph />} size={size} />);
    expect(container.firstElementChild).toHaveClass('cai-icon', `cai-icon--${size}`);
  });

  it('names a meaningful icon as an image', async () => {
    const { container } = render(<CaielumIcons glyph={<Glyph />} label="Verified" />);
    const icon = screen.getByRole('img', { name: 'Verified' });
    expect(icon).not.toHaveAttribute('aria-hidden');
    await expectNoAxeViolations(container);
  });

  it('keeps custom classes and attributes, and forwards the ref', async () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <p>
        Saved
        <CaielumIcons ref={ref} glyph={<Glyph />} className="extra" data-test="x" />
      </p>,
    );
    expect(ref.current).toHaveClass('cai-icon', 'extra');
    expect(ref.current).toHaveAttribute('data-test', 'x');
    await expectNoAxeViolations(container);
  });
});
