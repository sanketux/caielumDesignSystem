import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { X } from '../CaielumIcons/glyphs';
import { cx } from '../utils/cx';

export type BottomSheetSize = 'compact' | 'tall';

/** What asked the sheet to close, so a sheet holding unsaved input can confirm first. */
export type BottomSheetCloseReason = 'close-button' | 'escape' | 'backdrop' | 'drag';

export interface BottomSheetProps extends Omit<
  HTMLAttributes<HTMLDialogElement>,
  'title' | 'children' | 'onClose'
> {
  /** Shown when true. The sheet closes only when you set it to false. */
  open: boolean;
  /** Asks to close. Set `open` to false, or leave it open, for example to confirm first. */
  onClose: (reason: BottomSheetCloseReason) => void;
  /** Names the sheet. Always set it, even with `hideHeader`. */
  title: ReactNode;
  /** A line under the title. Screen readers read it as the sheet's description. */
  subtitle?: ReactNode;
  /** Compact hugs its content. Tall is fixed at 600, or 85% of a smaller screen, and scrolls. */
  size?: BottomSheetSize;
  /** The content. It has no padding: list rows bring their own; wrap anything else in 16px. */
  children: ReactNode;
  /** Actions under the content, such as an Apply button. */
  footer?: ReactNode;
  /** Hides the header on screen, as Figma's Show header off does. The title is still read out. */
  hideHeader?: boolean;
  /** Shows the close button. Without it, the button appears only when it has keyboard focus. */
  showClose?: boolean;
  /** Shows the grabber, and lets people drag the sheet down by it or the header to close it. */
  showGrabber?: boolean;
  /** The close button's accessible name. */
  closeLabel?: string;
  /** Focused when the sheet opens. Otherwise the browser focuses the first control. */
  initialFocus?: RefObject<HTMLElement | null>;
}

/** A drag past a quarter of the sheet's height, or a flick faster than 0.5px/ms, closes it. */
const DISMISS_DISTANCE = 0.25;
const DISMISS_VELOCITY = 0.5;
/** The flick speed is measured over the last 100ms of the drag. */
const VELOCITY_WINDOW = 100;

interface Drag {
  pointerId: number;
  startY: number;
  offset: number;
  samples: { y: number; t: number }[];
}

/** Puts the sheet back where it belongs, animating from wherever a drag left it. */
function settle(dialog: HTMLDialogElement) {
  dialog.style.removeProperty('transition');
  dialog.style.removeProperty('transform');
}

/**
 * A modal panel that rises from the bottom of a phone screen, for a short secondary choice.
 * Built on the native dialog: focus stays inside while it is open, Escape and a tap on the
 * backdrop ask to close it, and focus goes back to the trigger when it closes. The ref points to
 * the dialog. Tablets and desktops use Dialog instead, and sheets never stack.
 */
export const BottomSheet = forwardRef<HTMLDialogElement, BottomSheetProps>(function BottomSheet(
  {
    open,
    onClose,
    title,
    subtitle,
    size = 'compact',
    children,
    footer,
    hideHeader = false,
    showClose = false,
    showGrabber = true,
    closeLabel = 'Close',
    initialFocus,
    id,
    className,
    ...props
  },
  ref,
) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  useImperativeHandle(ref, () => dialogRef.current as HTMLDialogElement, []);

  const autoId = useId();
  const titleId = `${id ?? autoId}-title`;
  const subtitleId = `${id ?? autoId}-subtitle`;
  const hasSubtitle = subtitle !== undefined && subtitle !== null && subtitle !== false;
  const hasFooter = footer !== undefined && footer !== null && footer !== false;

  // Never neither: with no header the grabber stays, and with no grabber the close button shows.
  const draggable = showGrabber || hideHeader;
  const closeVisible = showClose || !draggable;

  const [scrolled, setScrolled] = useState(false);
  const drag = useRef<Drag | null>(null);

  // The latest props, for the dialog's own events, which arrive outside a render.
  const latest = useRef({ open, onClose });
  useEffect(() => {
    latest.current = { open, onClose };
  });

  // The native dialog follows `open`.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      initialFocus?.current?.focus();
    } else if (!open && dialog.open) {
      settle(dialog);
      dialog.close();
    }
  }, [open, initialFocus]);

  // Escape, the backdrop and the browser's own closing all come through here as requests.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let pressedBackdrop = false;
    const onPointerDown = (event: Event) => {
      pressedBackdrop = event.target === dialog;
    };
    // The backdrop belongs to the dialog, and the sheet's parts fill it, so a click that both
    // starts and ends on the dialog itself is a tap on the backdrop.
    const onClick = (event: Event) => {
      if (event.target === dialog && pressedBackdrop) latest.current.onClose('backdrop');
    };
    const onCancel = (event: Event) => {
      event.preventDefault();
      latest.current.onClose('escape');
    };
    // The browser can close a dialog itself, for example on a second Escape. Ask the same way,
    // and reopen it if the answer is to stay open.
    const onNativeClose = () => {
      if (!latest.current.open) return;
      latest.current.onClose('escape');
      requestAnimationFrame(() => {
        if (latest.current.open && !dialog.open) dialog.showModal();
      });
    };
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('click', onClick);
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onNativeClose);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('click', onClick);
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onNativeClose);
    };
  }, []);

  // The on-screen keyboard shrinks the visible area but not the page, so it would cover the
  // footer. Lift the sheet above it and fit its height to what is left.
  useEffect(() => {
    const dialog = dialogRef.current;
    const viewport = window.visualViewport;
    if (!open || !dialog || !viewport) return;
    const update = () => {
      // Pinch zoom also shrinks the visible area. Only the keyboard should move the sheet.
      if (Math.abs(viewport.scale - 1) > 0.01) {
        dialog.style.removeProperty('--_viewport');
        dialog.style.removeProperty('--_keyboard');
        return;
      }
      const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      dialog.style.setProperty('--_viewport', `${viewport.height}px`);
      dialog.style.setProperty('--_keyboard', `${covered}px`);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      dialog.style.removeProperty('--_viewport');
      dialog.style.removeProperty('--_keyboard');
    };
  }, [open]);

  // Drag down by the grabber or the header. Not by the content, where a downward swipe scrolls.
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    const dialog = dialogRef.current;
    if (!draggable || !dialog || !event.isPrimary || event.button !== 0) return;
    if ((event.target as Element).closest('button, a, input, select, textarea')) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      offset: 0,
      samples: [{ y: event.clientY, t: event.timeStamp }],
    };
    dialog.style.transition = 'none';
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    const dialog = dialogRef.current;
    if (!current || !dialog || event.pointerId !== current.pointerId) return;
    current.offset = Math.max(0, event.clientY - current.startY);
    current.samples = [
      ...current.samples.filter((s) => event.timeStamp - s.t <= VELOCITY_WINDOW),
      { y: event.clientY, t: event.timeStamp },
    ];
    dialog.style.transform = `translateY(${current.offset}px)`;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    const dialog = dialogRef.current;
    if (!current || !dialog || event.pointerId !== current.pointerId) return;
    drag.current = null;
    const recent = [
      ...current.samples.filter((s) => event.timeStamp - s.t <= VELOCITY_WINDOW),
      { y: event.clientY, t: event.timeStamp },
    ];
    const first = recent[0]!;
    const last = recent[recent.length - 1]!;
    const velocity = last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
    const dismiss =
      event.type === 'pointerup' &&
      current.offset > 0 &&
      (current.offset > dialog.offsetHeight * DISMISS_DISTANCE || velocity > DISMISS_VELOCITY);
    if (!dismiss) {
      settle(dialog);
      return;
    }
    latest.current.onClose('drag');
    // Closing slides on from where the drag let go. If the answer is to stay open, snap back.
    requestAnimationFrame(() => {
      if (latest.current.open) settle(dialog);
    });
  };

  const dragHandlers = draggable
    ? {
        onPointerDown: startDrag,
        onPointerMove: moveDrag,
        onPointerUp: endDrag,
        onPointerCancel: endDrag,
      }
    : {};

  return (
    <dialog
      {...props}
      ref={dialogRef}
      id={id}
      className={cx(
        'cai-bottom-sheet',
        size === 'tall' && 'cai-bottom-sheet--tall',
        scrolled && 'cai-bottom-sheet--scrolled',
        draggable && 'cai-bottom-sheet--draggable',
        className,
      )}
      aria-labelledby={titleId}
      aria-describedby={hasSubtitle ? subtitleId : undefined}
    >
      {draggable && (
        <div className="cai-bottom-sheet__grabber" aria-hidden="true" {...dragHandlers} />
      )}
      <div
        className={cx('cai-bottom-sheet__header', hideHeader && 'cai-bottom-sheet__header--hidden')}
        {...dragHandlers}
      >
        <div className="cai-bottom-sheet__copy">
          <h2 className="cai-bottom-sheet__title" id={titleId}>
            {title}
          </h2>
          {hasSubtitle && (
            <p className="cai-bottom-sheet__subtitle" id={subtitleId}>
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          className={cx(
            'cai-bottom-sheet__close',
            !closeVisible && 'cai-bottom-sheet__close--hidden',
          )}
          aria-label={closeLabel}
          onClick={() => onClose('close-button')}
        >
          <CaielumIcons size="sm" glyph={<X />} />
        </button>
      </div>
      <div
        className="cai-bottom-sheet__body"
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}
      >
        {children}
      </div>
      {hasFooter && <div className="cai-bottom-sheet__footer">{footer}</div>}
    </dialog>
  );
});
