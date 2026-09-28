import { Button, Scrim } from '@sanketux/react';
import { useEffect, useRef, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { panelHtml, toReact, toScript, type ScrimConfig } from './scrimCode';

/** A page in miniature: a heading, a filter button and a few result cards. */
export function MiniPage({ onFilters }: { onFilters?: () => void }) {
  return (
    <div className="sc-page">
      <div className="sc-page-head">
        <b>Kerala packages</b>
        {onFilters ? (
          <Button intent="secondary" size="sm" onClick={onFilters}>
            Filters
          </Button>
        ) : (
          <span className="sc-chip">Filters</span>
        )}
      </div>
      {['Backwaters & Hills Escape', 'Munnar Tea Trails', 'Alleppey Houseboat'].map((name) => (
        <div key={name} className="sc-card">
          <span className="sc-thumb" />
          <span>
            <b>{name}</b>
            <small>7 nights · from ₹48,000</small>
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ScrimPlayground() {
  const [open, setOpen] = useState(true);
  const [dismissible, setDismissible] = useState(true);
  const [lang, setLang] = useState<'react' | 'html'>('react');
  const close = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);

  // Focus moves into the panel when it opens and back to the page's button when it closes.
  useEffect(() => {
    if (!opened.current) return;
    if (open) close.current?.focus();
    else document.querySelector<HTMLButtonElement>('.sc-frame .sc-page-head button')?.focus();
  }, [open]);
  // Escape closes the panel while it is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      opened.current = true;
      setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  const show = (next: boolean) => {
    opened.current = true;
    setOpen(next);
  };

  const cfg: ScrimConfig = { open, dismissible };
  const code = lang === 'react' ? toReact(cfg) : `${panelHtml(cfg)}\n\n${toScript(cfg)}`;
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. The script opens and closes the panel.';

  return (
    <section className="playground" aria-label="Scrim playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              On a page the scrim covers the whole window. Here it covers the frame.
            </span>
          </div>
          <div className="pg-stage">
            <div className="sc-frame">
              <div inert={open || undefined}>
                <MiniPage onFilters={() => show(true)} />
              </div>
              <Scrim open={open} onDismiss={dismissible ? () => show(false) : undefined} />
              <aside
                className="sc-panel"
                role="dialog"
                aria-modal="true"
                aria-label="Filters"
                hidden={!open}
              >
                <div className="sc-panel-head">
                  <b>Filters</b>
                  <Button intent="tertiary" size="sm" ref={close} onClick={() => show(false)}>
                    Close
                  </Button>
                </div>
                <span className="sc-line" />
                <span className="sc-line sc-line--short" />
                <span className="sc-line" />
              </aside>
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <div className="pg-control">
            <span className="pg-control-label">State</span>
            <div className="pg-chips">
              <Toggle on={open} label="Showing" onClick={() => show(!open)} />
            </div>
          </div>
          <div className="pg-control">
            <span className="pg-control-label">Closing</span>
            <div className="pg-chips">
              <Toggle
                on={dismissible}
                label="A click on the scrim closes"
                onClick={() => setDismissible(!dismissible)}
              />
            </div>
          </div>
          <p className="pg-hint">
            Escape and the Close button always close the panel. A click on the scrim can too, for a
            panel that holds nothing someone would lose. The scrim fades in over 200ms and out over
            150ms.
          </p>
        </div>
      </div>

      <div className="pg-code" data-code-panel>
        <div className="pg-code-bar">
          <div className="pg-code-tabs" role="group" aria-label="Code format">
            {(['react', 'html'] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
                {l === 'react' ? 'React' : 'HTML'}
              </button>
            ))}
          </div>
          <span className="pg-code-note">{note}</span>
          <CopyButton text={code} />
        </div>
        <pre>
          <code dangerouslySetInnerHTML={{ __html: highlight(code, lang) }} />
        </pre>
      </div>
    </section>
  );
}
