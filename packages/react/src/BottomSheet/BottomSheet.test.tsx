import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useRef, useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { BottomSheet, type BottomSheetProps } from './BottomSheet';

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

type Props = Partial<BottomSheetProps>;

/** A trigger and its sheet, open and closed by state, as an app would use it. */
function Sheet({ onClose, ...props }: Props) {
  const [open, setOpen] = useState(props.open ?? true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Choose tier
      </button>
      <BottomSheet
        title="Choose your tier"
        subtitle="Every tier is a full trip."
        {...props}
        open={open}
        onClose={(reason) => {
          onClose?.(reason);
          setOpen(false);
        }}
      >
        {props.children ?? <p>Standard, Deluxe or Luxury.</p>}
      </BottomSheet>
    </>
  );
}

const dialog = () => document.querySelector('dialog') as HTMLDialogElement;

describe('BottomSheet', () => {
  it('is a modal dialog named by its title and described by its subtitle', async () => {
    const { container } = render(<Sheet />);
    const sheet = screen.getByRole<HTMLDialogElement>('dialog', { name: 'Choose your tier' });
    expect(sheet).toBe(dialog());
    expect(sheet.open).toBe(true);
    expect(sheet).toHaveAccessibleDescription('Every tier is a full trip.');
    expect(sheet).toHaveClass('cai-bottom-sheet', 'cai-bottom-sheet--draggable');
    expect(sheet).not.toHaveClass('cai-bottom-sheet--tall');
    expect(sheet.querySelector('.cai-bottom-sheet__grabber')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Choose your tier' })).toHaveClass(
      'cai-bottom-sheet__title',
    );
    expect(sheet.querySelector('.cai-bottom-sheet__body')).toHaveTextContent('Standard');
    expect(sheet.querySelector('.cai-bottom-sheet__footer')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('always has a close button; with the grabber on, it shows only on keyboard focus', async () => {
    const onClose = vi.fn();
    render(<Sheet onClose={onClose} />);
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveClass('cai-bottom-sheet__close', 'cai-bottom-sheet__close--hidden');
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledWith('close-button');
    expect(dialog().open).toBe(false);
  });

  it('shows the close button when asked, and always when there is no grabber', () => {
    const { unmount } = render(<Sheet showClose />);
    expect(screen.getByRole('button', { name: 'Close' })).not.toHaveClass(
      'cai-bottom-sheet__close--hidden',
    );
    unmount();
    render(<Sheet showGrabber={false} closeLabel="Close tiers" />);
    expect(dialog().querySelector('.cai-bottom-sheet__grabber')).toBeNull();
    expect(dialog()).not.toHaveClass('cai-bottom-sheet--draggable');
    expect(screen.getByRole('button', { name: 'Close tiers' })).not.toHaveClass(
      'cai-bottom-sheet__close--hidden',
    );
  });

  it('keeps the title for screen readers, and the grabber, when the header is hidden', async () => {
    const { container } = render(<Sheet hideHeader showGrabber={false} />);
    expect(screen.getByRole('dialog', { name: 'Choose your tier' })).toBeInTheDocument();
    expect(dialog().querySelector('.cai-bottom-sheet__header')).toHaveClass(
      'cai-bottom-sheet__header--hidden',
    );
    expect(dialog().querySelector('.cai-bottom-sheet__grabber')).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  it('asks to close on Escape, stopping the browser from closing it first', () => {
    const onClose = vi.fn();
    render(<Sheet onClose={onClose} />);
    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      dialog().dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledWith('escape');
    expect(dialog().open).toBe(false);
  });

  it('asks to close on a tap on the backdrop, but not on the content', () => {
    const onClose = vi.fn();
    render(<Sheet onClose={onClose} />);
    const body = dialog().querySelector('.cai-bottom-sheet__body')!;
    fireEvent.pointerDown(body);
    fireEvent.click(body);
    expect(onClose).not.toHaveBeenCalled();
    // A press that starts on the content and ends on the backdrop is not a tap on the backdrop.
    fireEvent.pointerDown(body);
    fireEvent.click(dialog());
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.pointerDown(dialog());
    fireEvent.click(dialog());
    expect(onClose).toHaveBeenCalledWith('backdrop');
  });

  it('can stay open when asked to close, for example to confirm first', async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose} title="Traveller details">
        <p>Two adults, one child.</p>
      </BottomSheet>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledWith('close-button');
    expect(dialog().open).toBe(true);
  });

  it('closes when dragged down past a quarter of its height, by the grabber or the header', () => {
    const onClose = vi.fn();
    render(<Sheet onClose={onClose} />);
    Object.defineProperty(dialog(), 'offsetHeight', { value: 400 });
    const grabber = dialog().querySelector('.cai-bottom-sheet__grabber')!;
    const at = (clientY: number) => ({ pointerId: 1, isPrimary: true, button: 0, clientY });
    fireEvent.pointerDown(grabber, at(0));
    fireEvent.pointerMove(grabber, at(60));
    expect(dialog().style.transform).toBe('translateY(60px)');
    expect(dialog().style.transition).toBe('none');
    // Dragging up does not lift it past its place.
    fireEvent.pointerMove(grabber, at(-40));
    expect(dialog().style.transform).toBe('translateY(0px)');
    fireEvent.pointerMove(grabber, at(150));
    fireEvent.pointerUp(grabber, at(150));
    expect(onClose).toHaveBeenCalledWith('drag');
    expect(dialog().open).toBe(false);
    expect(dialog().style.transform).toBe('');
  });

  it('snaps back when a drag is cancelled, and never starts on the close button', () => {
    const onClose = vi.fn();
    render(<Sheet onClose={onClose} showClose />);
    Object.defineProperty(dialog(), 'offsetHeight', { value: 400 });
    const header = dialog().querySelector('.cai-bottom-sheet__header')!;
    const at = (clientY: number) => ({ pointerId: 1, isPrimary: true, button: 0, clientY });
    fireEvent.pointerDown(header, at(0));
    fireEvent.pointerMove(header, at(200));
    fireEvent.pointerCancel(header, at(200));
    expect(onClose).not.toHaveBeenCalled();
    expect(dialog().style.transform).toBe('');
    const close = screen.getByRole('button', { name: 'Close' });
    fireEvent.pointerDown(close, at(0));
    fireEvent.pointerMove(header, at(200));
    expect(dialog().style.transform).toBe('');
  });

  it('draws the hairline under the header once the content has scrolled', () => {
    render(<Sheet size="tall" />);
    const body = dialog().querySelector('.cai-bottom-sheet__body')!;
    expect(dialog()).toHaveClass('cai-bottom-sheet--tall');
    expect(dialog()).not.toHaveClass('cai-bottom-sheet--scrolled');
    body.scrollTop = 24;
    fireEvent.scroll(body);
    expect(dialog()).toHaveClass('cai-bottom-sheet--scrolled');
    body.scrollTop = 0;
    fireEvent.scroll(body);
    expect(dialog()).not.toHaveClass('cai-bottom-sheet--scrolled');
  });

  it('pins a footer under the content', () => {
    render(
      <Sheet
        footer={
          <button type="button" className="cai-button">
            Apply
          </button>
        }
      />,
    );
    expect(dialog().querySelector('.cai-bottom-sheet__footer')).toContainElement(
      screen.getByRole('button', { name: 'Apply' }),
    );
  });

  it('opens and closes with its trigger, focusing what it is told to', async () => {
    function WithFocus() {
      const [open, setOpen] = useState(false);
      const deluxe = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Choose tier
          </button>
          <BottomSheet
            open={open}
            onClose={() => setOpen(false)}
            title="Choose your tier"
            initialFocus={deluxe}
          >
            <button type="button">Standard</button>
            <button type="button" ref={deluxe}>
              Deluxe
            </button>
          </BottomSheet>
        </>
      );
    }
    render(<WithFocus />);
    expect(dialog().open).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Choose tier' }));
    expect(dialog().open).toBe(true);
    expect(screen.getByRole('button', { name: 'Deluxe' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialog().open).toBe(false);
  });

  it('forwards the ref to the dialog, and builds the title id from its id', () => {
    const ref = createRef<HTMLDialogElement>();
    render(
      <BottomSheet ref={ref} id="tier-sheet" open onClose={() => {}} title="Tier" className="extra">
        Content
      </BottomSheet>,
    );
    expect(ref.current).toBe(dialog());
    expect(dialog()).toHaveAttribute('id', 'tier-sheet');
    expect(dialog()).toHaveAttribute('aria-labelledby', 'tier-sheet-title');
    expect(dialog()).not.toHaveAttribute('aria-describedby');
    expect(dialog()).toHaveClass('cai-bottom-sheet', 'extra');
  });
});
