import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { X } from '../CaielumIcons/glyphs';
import { cx } from '../utils/cx';

export type DialogSize = 'sm' | 'md' | 'lg';

/** What asked the dialog to close, so one holding unsaved input can confirm first. */
export type DialogCloseReason = 'close-button' | 'escape';

export interface DialogProps extends Omit<
  HTMLAttributes<HTMLDialogElement>,
  'title' | 'children' | 'onClose' | 'role'
> {
  /** Shown when true. The dialog closes only when you set it to false. */
  open: boolean;
  /** Asks to close. Set `open` to false, or leave it open, for example to confirm first. */
  onClose: (reason: DialogCloseReason) => void;
  /** Names the dialog. */
  title: ReactNode;
  /** A line under the title. Screen readers read it as the dialog's description. */
  subtitle?: ReactNode;
  /** 460, 640 or 820 wide, never closer than 16px to the screen's edges. */
  size?: DialogSize;
  /** The content between the header and the footer. A confirmation has none. */
  children?: ReactNode;
  /** The actions, usually Buttons, right-aligned at the bottom. */
  footer?: ReactNode;
  /** Shows the close button. Off by default: a confirmation should not have a third way out. */
  showClose?: boolean;
  /** The close button's accessible name. */
  closeLabel?: string;
  /** Focused when the dialog opens. Otherwise the browser focuses the first control. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Marks it as an alert dialog, for a confirmation that interrupts, such as leaving a task. */
  alert?: boolean;
}

/**
 * A modal card in the middle of the screen, for a decision or a short task on tablets and
 * desktops. Built on the native dialog: focus stays inside while it is open, Escape asks to close
 * it, and focus goes back to the trigger when it closes. A click on the backdrop does nothing.
 * The ref points to the dialog. Phones use BottomSheet for the same content.
 */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  {
    open,
    onClose,
    title,
    subtitle,
    size = 'sm',
    children,
    footer,
    showClose = false,
    closeLabel = 'Close',
    initialFocus,
    alert = false,
    id,
    className,
    ...props
  },
  ref,
) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useImperativeHandle(ref, () => dialogRef.current as HTMLDialogElement, []);

  const autoId = useId();
  const titleId = `${id ?? autoId}-title`;
  const subtitleId = `${id ?? autoId}-subtitle`;
  const hasSubtitle = subtitle !== undefined && subtitle !== null && subtitle !== false;
  const hasBody = children !== undefined && children !== null && children !== false;
  const hasFooter = footer !== undefined && footer !== null && footer !== false;

  // Whether content is hidden above or below the body's scroll, for the hairlines.
  const [edges, setEdges] = useState({ scrolled: false, more: false });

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
      dialog.close();
    }
  }, [open, initialFocus]);

  // Escape and the browser's own closing come through here as requests.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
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
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onNativeClose);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onNativeClose);
    };
  }, []);

  // The hairlines follow the body's scroll, and its size, which changes as the screen does.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const measure = () => {
      const scrolled = body.scrollTop > 0;
      const more = body.scrollTop + body.clientHeight < body.scrollHeight - 1;
      setEdges((e) => (e.scrolled === scrolled && e.more === more ? e : { scrolled, more }));
    };
    body.addEventListener('scroll', measure, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(body);
    if (body.firstElementChild) observer?.observe(body.firstElementChild);
    return () => {
      body.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [hasBody]);

  return (
    <dialog
      {...props}
      ref={dialogRef}
      id={id}
      role={alert ? 'alertdialog' : undefined}
      className={cx(
        'cai-dialog',
        size !== 'sm' && `cai-dialog--${size}`,
        hasBody && edges.scrolled && 'cai-dialog--scrolled',
        hasBody && edges.more && 'cai-dialog--more',
        className,
      )}
      aria-labelledby={titleId}
      aria-describedby={hasSubtitle ? subtitleId : undefined}
    >
      <div className="cai-dialog__header">
        <div className="cai-dialog__copy">
          <h2 className="cai-dialog__title" id={titleId}>
            {title}
          </h2>
          {hasSubtitle && (
            <p className="cai-dialog__subtitle" id={subtitleId}>
              {subtitle}
            </p>
          )}
        </div>
        {showClose && (
          <button
            type="button"
            className="cai-dialog__close"
            aria-label={closeLabel}
            onClick={() => onClose('close-button')}
          >
            <CaielumIcons size="sm" glyph={<X />} />
          </button>
        )}
      </div>
      {hasBody && (
        <div className="cai-dialog__body" ref={bodyRef}>
          {children}
        </div>
      )}
      {hasFooter && <div className="cai-dialog__footer">{footer}</div>}
    </dialog>
  );
});
