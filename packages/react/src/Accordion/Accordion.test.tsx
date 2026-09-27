import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Accordion } from './Accordion';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const TITLE = 'What is included in the price?';
const BODY = 'Accommodation as per your selected tier, meals shown in the day plan.';

describe('Accordion', () => {
  it('is a heading holding a button that controls a region', async () => {
    const { container } = render(
      <Accordion title={TITLE} id="price">
        <p>{BODY}</p>
      </Accordion>,
    );
    const heading = screen.getByRole('heading', { level: 3, name: TITLE });
    const button = screen.getByRole('button', { name: TITLE });
    expect(heading).toContainElement(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'price-panel');
    const panel = document.getElementById('price-panel')!;
    expect(panel).toHaveAttribute('role', 'region');
    expect(panel).toHaveAttribute('aria-labelledby', 'price-trigger');
    expect(panel).toHaveTextContent(BODY);
    expect(container.querySelector('.cai-accordion__caret')).toHaveAttribute('aria-hidden', 'true');
    await expectNoAxeViolations(container);
  });

  it('opens and closes from the button, with the mouse or the keyboard', async () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <Accordion title={TITLE} onOpenChange={onOpenChange}>
        {BODY}
      </Accordion>,
    );
    const button = screen.getByRole('button');
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await expectNoAxeViolations(container);
    await userEvent.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard(' ');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(onOpenChange).toHaveBeenCalledTimes(3);
  });

  it('starts open with defaultOpen, and can be controlled', async () => {
    const { unmount } = render(
      <Accordion title={TITLE} defaultOpen>
        {BODY}
      </Accordion>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    unmount();
    function OneAtATime() {
      const [open, setOpen] = useState<string | null>('a');
      return (
        <>
          {['a', 'b'].map((key) => (
            <Accordion
              key={key}
              title={`Question ${key}`}
              open={open === key}
              onOpenChange={(next) => setOpen(next ? key : null)}
            >
              Answer {key}
            </Accordion>
          ))}
        </>
      );
    }
    render(<OneAtATime />);
    const [a, b] = screen.getAllByRole('button');
    expect(a).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(b!);
    expect(a).toHaveAttribute('aria-expanded', 'false');
    expect(b).toHaveAttribute('aria-expanded', 'true');
  });

  it('takes the heading level that fits the page', () => {
    render(
      <Accordion title={TITLE} headingLevel={2}>
        {BODY}
      </Accordion>,
    );
    expect(screen.getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument();
  });

  it('forwards the ref and extra props to the wrapper, and makes its own ids', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Accordion ref={ref} title={TITLE} className="extra" data-kind="faq">
        {BODY}
      </Accordion>,
    );
    expect(ref.current).toHaveClass('cai-accordion', 'extra');
    expect(ref.current).toHaveAttribute('data-kind', 'faq');
    const button = screen.getByRole('button');
    expect(document.getElementById(button.getAttribute('aria-controls')!)).toHaveClass(
      'cai-accordion__panel',
    );
  });
});
