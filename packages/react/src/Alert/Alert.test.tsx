import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Alert, type AlertIntent } from './Alert';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const TITLE = 'Hotels may be substituted.';
const MESSAGE = 'If a listed hotel is unavailable we will move you to the same category or better.';

describe('Alert', () => {
  it('draws the title and message, with the icon named by its intent', async () => {
    const { container } = render(<Alert title={TITLE}>{MESSAGE}</Alert>);
    const alert = container.firstElementChild!;
    expect(alert).toHaveClass('cai-alert');
    expect(alert).not.toHaveAttribute('role');
    expect(screen.getByRole('img', { name: 'Information' })).toHaveClass('cai-alert__icon');
    expect(screen.getByText(TITLE)).toHaveClass('cai-alert__title');
    expect(screen.getByText(MESSAGE)).toHaveClass('cai-alert__message');
    expect(screen.queryByRole('button')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it.each([
    ['positive', 'Success'],
    ['notice', 'Warning'],
    ['negative', 'Error'],
  ] as const)('takes the %s intent, with its own glyph and name', (intent, name) => {
    const { container } = render(<Alert intent={intent as AlertIntent}>{MESSAGE}</Alert>);
    expect(container.firstElementChild).toHaveClass(`cai-alert--${intent}`);
    expect(screen.getByRole('img', { name })).toBeInTheDocument();
  });

  it('gives each intent a different glyph, so it never rests on colour', () => {
    const paths = (['info', 'positive', 'notice', 'negative'] as const).map((intent) => {
      const { container, unmount } = render(<Alert intent={intent}>{MESSAGE}</Alert>);
      const d = container.querySelector('path')!.getAttribute('d');
      unmount();
      return d;
    });
    expect(new Set(paths).size).toBe(4);
  });

  it('leaves out the title or the icon when asked, and can rename the icon', () => {
    const { container, unmount } = render(<Alert showIcon={false}>{MESSAGE}</Alert>);
    expect(container.querySelector('.cai-alert__icon')).toBeNull();
    expect(container.querySelector('.cai-alert__title')).toBeNull();
    unmount();
    render(
      <Alert intent="negative" iconLabel="Payment failed">
        {MESSAGE}
      </Alert>,
    );
    expect(screen.getByRole('img', { name: 'Payment failed' })).toBeInTheDocument();
  });

  it('as a toast, floats and shows a close button that dismisses it', async () => {
    const onDismiss = vi.fn();
    const { container } = render(
      <Alert intent="positive" title="Enquiry sent." toast onDismiss={onDismiss} role="status">
        A trip manager will call you today.
      </Alert>,
    );
    expect(container.firstElementChild).toHaveClass('cai-alert--toast');
    expect(screen.getByRole('status')).toHaveTextContent('Enquiry sent.');
    const close = screen.getByRole('button', { name: 'Dismiss' });
    expect(close).toHaveClass('cai-alert__close');
    await userEvent.click(close);
    expect(onDismiss).toHaveBeenCalledOnce();
    await expectNoAxeViolations(container);
  });

  it('forwards the ref and extra props to the card', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Alert ref={ref} className="extra" id="note" role="alert">
        {MESSAGE}
      </Alert>,
    );
    expect(ref.current).toBe(screen.getByRole('alert'));
    expect(ref.current).toHaveClass('cai-alert', 'extra');
    expect(ref.current).toHaveAttribute('id', 'note');
  });
});
