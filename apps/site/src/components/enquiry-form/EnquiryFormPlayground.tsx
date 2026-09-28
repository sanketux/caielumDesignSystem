import { Button, EnquiryForm } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  COPY,
  MONTHS,
  STATE_NAMES,
  toHtml,
  toReact,
  toScript,
  type EnquiryState,
} from './enquiryFormCode';

type Width = 'desktop' | 'tablet' | 'mobile';
const WIDTHS: Width[] = ['desktop', 'tablet', 'mobile'];
const WIDTH_NAMES: Record<Width, string> = {
  desktop: 'Desktop',
  tablet: 'Tablet',
  mobile: 'Mobile',
};

type View = 'live' | EnquiryState;
const VIEWS: View[] = ['live', 'default', 'error', 'submitting', 'success'];
const VIEW_NAMES: Record<View, string> = { live: 'Try it', ...STATE_NAMES };

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function EnquiryFormPlayground() {
  const [width, setWidth] = useState<Width>('desktop');
  const [view, setView] = useState<View>('live');
  const [fails, setFails] = useState(false);
  // A new key starts the live form again, empty.
  const [run, setRun] = useState(0);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const state: EnquiryState = view === 'live' ? 'default' : view;
  const code =
    lang === 'react' ? toReact() : `${toHtml({ state, id: 'enquiry' })}\n\n${toScript()}`;
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. The script checks the fields before the form is sent.';

  const send = async () => {
    await wait(1200);
    if (fails) throw new Error('Not sent');
  };

  return (
    <section className="playground playground--stacked" aria-label="Enquiry form playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {view === 'live'
                ? 'Fill it in and send: it checks the fields, sends for a moment, then thanks you.'
                : `Figma’s ${STATE_NAMES[state]} state, drawn from the copied HTML.`}
            </span>
            {view === 'live' && (
              <button type="button" className="chip" onClick={() => setRun(run + 1)}>
                Start again
              </button>
            )}
          </div>
          <div className="pg-stage">
            <div className={`ef-frame ef-frame--${width}`}>
              {view === 'live' ? (
                <EnquiryForm
                  key={run}
                  context={COPY.context}
                  months={MONTHS}
                  onSubmit={send}
                  success={{
                    message: COPY.successMessage,
                    action: (
                      <Button intent="secondary" onClick={() => setRun(run + 1)}>
                        Send another
                      </Button>
                    ),
                  }}
                />
              ) : (
                <div
                  className="ef-static"
                  dangerouslySetInnerHTML={{ __html: toHtml({ state, id: `pg-${state}` }) }}
                />
              )}
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Width"
            value={width}
            options={WIDTHS}
            names={WIDTH_NAMES}
            columns={3}
            onChange={setWidth}
          />
          <Segmented
            label="State"
            value={view}
            options={VIEWS}
            names={VIEW_NAMES}
            columns={3}
            onChange={setView}
          />
          {view === 'live' && (
            <div className="pg-control">
              <span className="pg-control-label">Network</span>
              <div className="pg-chips">
                <Toggle on={fails} label="Sending fails" onClick={() => setFails(!fails)} />
              </div>
            </div>
          )}
          <p className="pg-hint">
            Figma draws three widths: 760, 600 and 358. In code the form fills its column, and puts
            two fields side by side once it is 520 wide, measuring its own space rather than the
            screen, so it also stacks in a narrow sidebar.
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
