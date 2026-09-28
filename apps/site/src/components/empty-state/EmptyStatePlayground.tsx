import { Button, EmptyState } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  ILLUSTRATIONS,
  SAMPLE,
  toHtml,
  toReact,
  type EmptyStateConfig,
  type IllustrationKey,
} from './emptyStateCode';

type Breakpoint = 'mobile' | 'tablet' | 'desktop';
const BREAKPOINTS: Breakpoint[] = ['mobile', 'tablet', 'desktop'];
const BREAKPOINT_NAMES: Record<Breakpoint, string> = {
  mobile: 'Mobile',
  tablet: 'Tablet',
  desktop: 'Desktop',
};

type Art = IllustrationKey | 'none';
const ARTS: Art[] = ['packages', 'bookings', 'none'];
const ART_NAMES: Record<Art, string> = {
  packages: 'No packages',
  bookings: 'No bookings',
  none: 'None',
};

export default function EmptyStatePlayground() {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('desktop');
  const [art, setArt] = useState<Art>('packages');
  const [withAction, setWithAction] = useState(true);
  const [title, setTitle] = useState(SAMPLE.title);
  const [message, setMessage] = useState(SAMPLE.message ?? '');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const cfg: EmptyStateConfig = {
    title: title.trim() || SAMPLE.title,
    message: message.trim() || undefined,
    illustration: art === 'none' ? null : art,
    action: withAction ? SAMPLE.action : null,
  };
  const code = lang === 'react' ? toReact(cfg) : toHtml(cfg);

  return (
    <section className="playground" aria-label="Empty state playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              On a page the screen picks the breakpoint. Here the frame is set to{' '}
              {BREAKPOINT_NAMES[breakpoint].toLowerCase()}.
            </span>
          </div>
          <div className="pg-stage">
            <div className={`es-frame es-frame--${breakpoint}`}>
              <EmptyState
                // A new breakpoint or artwork plays the arrival again.
                key={`${breakpoint}-${art}`}
                title={cfg.title}
                message={cfg.message}
                illustration={cfg.illustration ? ILLUSTRATIONS[cfg.illustration].src : undefined}
                action={cfg.action ? <Button>{cfg.action}</Button> : undefined}
              />
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Breakpoint"
            value={breakpoint}
            options={BREAKPOINTS}
            names={BREAKPOINT_NAMES}
            columns={3}
            onChange={setBreakpoint}
          />
          <Segmented
            label="Illustration"
            value={art}
            options={ARTS}
            names={ART_NAMES}
            columns={3}
            onChange={setArt}
          />
          <div className="pg-control">
            <span className="pg-control-label">Action</span>
            <div className="pg-chips">
              <Toggle on={withAction} label="Button" onClick={() => setWithAction(!withAction)} />
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-es-title">
              Title
            </label>
            <input
              id="pg-es-title"
              className="pg-input"
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-es-message">
              Message
            </label>
            <input
              id="pg-es-message"
              className="pg-input"
              type="text"
              maxLength={140}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <p className="pg-hint">
            The title says what happened and the message what to do next. Each breakpoint drops the
            title and message a text style; on a phone the button spans the width.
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
          <span className="pg-code-note">
            {lang === 'react'
              ? 'Import styles.css once at your app root.'
              : 'Link caielum.css once per page. No script needed.'}
          </span>
          <CopyButton text={code} />
        </div>
        <pre>
          <code dangerouslySetInnerHTML={{ __html: highlight(code, lang) }} />
        </pre>
      </div>
    </section>
  );
}
