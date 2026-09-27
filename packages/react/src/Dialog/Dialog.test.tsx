import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useRef, useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Dialog, type DialogProps } from './Dialog';

// jsdom has the dialog element but not its methods. Real browsers also trap focus and make the
// page inert; the Storybook stories cover that.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
});

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

type Props = Partial<DialogProps>;

/** A trigger and its confirmation, open and closed by state, as an app would use it. */
function Confirm({ onClose, ...props }: Props) {
  const [open, setOpen] = useState(props.open ?? true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Leave
      </button>
      <Dialog
        title="Leave building your personalised trip?"
        subtitle="Your answers won't be saved."
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)}>
              Leave
            </button>
            <button type="button" onClick={() => setOpen(false)}>
              Keep going
            </button>
          </>
        }
        {...props}
        open={open}
        onClose={(reason) => {
          onClose?.(reason);
          setOpen(false);
        }}
      />
    </>
  );
}

const dialog = () => document.querySelector('dialog') as HTMLDialogElement;

describe('Dialog', () => {
  it('is a modal dialog named by its title and described by its subtitle', async () => {
    const { container } = render(<Confirm />);
    const modal = screen.getByRole<HTMLDialogElement>('dialog', {
      name: 'Leave building your personalised trip?',
    });
    expect(modal).toBe(dialog());
    expect(modal.open).toBe(true);
    expect(modal).toHaveAccessibleDescription("Your answers won't be saved.");
    expect(modal).toHaveClass('cai-dialog');
    expect(modal).not.toHaveClass('cai-dialog--md');
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('cai-dialog__title');
    // A confirmation: no body and, by default, no close button.
    expect(modal.querySelector('.cai-dialog__body')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(modal.querySelector('.cai-dialog__footer')).toContainElement(
      screen.getByRole('button', { name: 'Keep going' }),
    );
    await expectNoAxeViolations(container);
  });

  it('takes the md and lg sizes, and the alert dialog role', async () => {
    const { container, unmount } = render(<Confirm size="md" alert />);
    expect(screen.getByRole('alertdialog')).toHaveClass('cai-dialog', 'cai-dialog--md');
    await expectNoAxeViolations(container);
    unmount();
    render(<Confirm size="lg" />);
    expect(dialog()).toHaveClass('cai-dialog--lg');
    expect(dialog()).not.toHaveAttribute('role');
  });

  it('shows the close button when asked, which asks to close', async () => {
    const onClose = vi.fn();
    const { container } = render(<Confirm onClose={onClose} showClose closeLabel="Close" />);
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveClass('cai-dialog__close');
    expect(close.closest('.cai-dialog__header')).not.toBeNull();
    await expectNoAxeViolations(container);
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledWith('close-button');
    expect(dialog().open).toBe(false);
  });

  it('asks to close on Escape, stopping the browser from closing it first', () => {
    const onClose = vi.fn();
    render(<Confirm onClose={onClose} />);
    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      dialog().dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledWith('escape');
    expect(dialog().open).toBe(false);
  });

  it('does not close on a click on the backdrop', () => {
    const onClose = vi.fn();
    render(<Confirm onClose={onClose} />);
    fireEvent.pointerDown(dialog());
    fireEvent.click(dialog());
    expect(onClose).not.toHaveBeenCalled();
    expect(dialog().open).toBe(true);
  });

  it('can stay open when asked to close, for example to confirm first', async () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Traveller details" showClose />);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledWith('close-button');
    expect(dialog().open).toBe(true);
  });

  it('puts content in a body that scrolls, with hairlines while content is hidden', () => {
    render(
      <Confirm>
        <p>Two adults, one child.</p>
      </Confirm>,
    );
    const body = dialog().querySelector<HTMLElement>('.cai-dialog__body')!;
    expect(body).toHaveTextContent('Two adults');
    Object.defineProperty(body, 'clientHeight', { value: 200, configurable: true });
    Object.defineProperty(body, 'scrollHeight', { value: 500, configurable: true });
    fireEvent.scroll(body);
    expect(dialog()).toHaveClass('cai-dialog--more');
    expect(dialog()).not.toHaveClass('cai-dialog--scrolled');
    body.scrollTop = 300;
    fireEvent.scroll(body);
    expect(dialog()).toHaveClass('cai-dialog--scrolled');
    expect(dialog()).not.toHaveClass('cai-dialog--more');
  });

  it('opens and closes with its trigger, focusing what it is told to', async () => {
    function WithFocus() {
      const [open, setOpen] = useState(false);
      const keep = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Exit
          </button>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            title="Leave?"
            initialFocus={keep}
            footer={
              <>
                <button type="button" onClick={() => setOpen(false)}>
                  Leave
                </button>
                <button type="button" ref={keep} onClick={() => setOpen(false)}>
                  Keep going
                </button>
              </>
            }
          />
        </>
      );
    }
    render(<WithFocus />);
    expect(dialog().open).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Exit' }));
    expect(dialog().open).toBe(true);
    expect(screen.getByRole('button', { name: 'Keep going' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Keep going' }));
    expect(dialog().open).toBe(false);
  });

  it('forwards the ref to the dialog, and builds the title id from its id', () => {
    const ref = createRef<HTMLDialogElement>();
    render(
      <Dialog ref={ref} id="leave" open onClose={() => {}} title="Leave?" className="extra" />,
    );
    expect(ref.current).toBe(dialog());
    expect(dialog()).toHaveAttribute('id', 'leave');
    expect(dialog()).toHaveAttribute('aria-labelledby', 'leave-title');
    expect(dialog()).not.toHaveAttribute('aria-describedby');
    expect(dialog()).toHaveClass('cai-dialog', 'extra');
  });
});
