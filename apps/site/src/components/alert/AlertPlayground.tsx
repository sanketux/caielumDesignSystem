import { Alert, Button } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  INTENT_NAMES,
  INTENTS,
  toHtml,
  toReact,
  toScript,
  type AlertConfig,
  type AlertIntent,
} from './alertCode';

type Kind = 'inline' | 'toast';
const KINDS: Kind[] = ['inline', 'toast'];
const KIND_NAMES: Record<Kind, string> = { inline: 'Inline', toast: 'Toast' };

const TITLE = 'Hotels may be substituted.';
const MESSAGE =
  'If a listed hotel is unavailable for your dates we will move you to the same category or better, and tell you before you pay anything.';

export default function AlertPlayground() {
  const [intent, setIntent] = useState<AlertIntent>('info');
  const [kind, setKind] = useState<Kind>('inline');
  const [showTitle, setShowTitle] = useState(true);
  const [showIcon, setShowIcon] = useState(true);
  const [title, setTitle] = useState(TITLE);
  const [shown, setShown] = useState(true);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const toast = kind === 'toast';
  const cfg: AlertConfig = {
    intent,
    title: showTitle ? title.trim() || 'Title' : undefined,
    message: MESSAGE,
    showIcon,
    toast,
    role: toast ? 'status' : undefined,
  };
  const code =
    lang === 'react' ? toReact(cfg) : toast ? `${toHtml(cfg)}\n\n${toScript()}` : toHtml(cfg);
  const note = toast
    ? 'A toast is announced: role="status".'
    : lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Alert playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {toast ? 'Press × to dismiss it.' : 'Inline: it sits in the page and does not float.'}
            </span>
          </div>
          <div className="pg-stage">
            <div className="al-frame">
              {shown ? (
                <Alert
                  intent={cfg.intent}
                  title={cfg.title}
                  showIcon={showIcon}
                  toast={toast}
                  onDismiss={toast ? () => setShown(false) : undefined}
                >
                  {MESSAGE}
                </Alert>
              ) : (
                <Button size="sm" intent="secondary" onClick={() => setShown(true)}>
                  Show it again
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Intent"
            value={intent}
            options={INTENTS}
            names={INTENT_NAMES}
            columns={2}
            onChange={(next) => {
              setIntent(next);
              setShown(true);
            }}
          />
          <Segmented
            label="Kind"
            value={kind}
            options={KINDS}
            names={KIND_NAMES}
            onChange={(next) => {
              setKind(next);
              setShown(true);
            }}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              <Toggle on={showTitle} label="Title" onClick={() => setShowTitle(!showTitle)} />
              <Toggle on={showIcon} label="Icon" onClick={() => setShowIcon(!showIcon)} />
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-title">
              Title
            </label>
            <input
              id="pg-title"
              className="pg-input"
              type="text"
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <p className="pg-hint">
            A toast adds the close button, elevation 2 and a 420 cap. Where it floats and when it
            goes is up to the page.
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
