import { Button, Dialog } from '@sanketux/react';
import { useMemo, useRef, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  SIZE_NAMES,
  SIZES,
  toHtml,
  toPreview,
  toReact,
  toScript,
  toTrigger,
  type DialogConfig,
} from './dialogCode';
import { inScreen, LEAVE, noteContent } from './dialogExamples';

const FOOTER = LEAVE.footer!;

export default function DialogPlayground() {
  const [cfg, setCfg] = useState<DialogConfig>({ ...LEAVE, id: 'leave-dialog' });
  const [body, setBody] = useState(false);
  const [lang, setLang] = useState<'react' | 'html'>('react');
  const [live, setLive] = useState(false);
  const keepGoing = useRef<HTMLButtonElement>(null);

  const update = (patch: Partial<DialogConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const shown = useMemo(() => ({ ...cfg, title: cfg.title.trim() || 'Title' }), [cfg]);
  const content = body ? noteContent : undefined;

  const code =
    lang === 'react'
      ? toReact(shown, content, 'Exit')
      : [toTrigger(shown.id, 'Exit'), toHtml(shown, content?.html), toScript(shown, body)].join(
          '\n\n',
        );
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'A native dialog: the script only opens and closes it.';

  return (
    <section className="playground" aria-label="Dialog playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">Over a page, as on a tablet or desktop</span>
            <Button size="sm" intent="secondary" onClick={() => setLive(true)}>
              Open the real dialog
            </Button>
          </div>
          <div className="pg-stage pg-stage--screen">
            <div
              className="dg-stage"
              dangerouslySetInnerHTML={{
                __html: inScreen(toPreview(shown, content?.html), { key: 'playground' }),
              }}
            />
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Size"
            value={cfg.size}
            options={SIZES}
            names={SIZE_NAMES}
            columns={3}
            onChange={(size) => update({ size })}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              <Toggle
                on={!!cfg.subtitle}
                label="Subtitle"
                onClick={() => update({ subtitle: cfg.subtitle ? undefined : LEAVE.subtitle })}
              />
              <Toggle
                on={!!cfg.showClose}
                label="Close"
                onClick={() => update({ showClose: !cfg.showClose })}
              />
              <Toggle on={body} label="Body" onClick={() => setBody(!body)} />
              <Toggle
                on={!!cfg.footer}
                label="Footer"
                onClick={() => update({ footer: cfg.footer ? undefined : FOOTER })}
              />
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
              value={cfg.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </div>
          <p className="pg-hint">
            Close is off by default: a confirmation should not have a third way out. Escape still
            asks to close; a click on the backdrop does nothing.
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

      <Dialog
        open={live}
        onClose={() => setLive(false)}
        title={shown.title}
        subtitle={shown.subtitle}
        size={shown.size}
        showClose={shown.showClose}
        alert={shown.alert}
        initialFocus={shown.footer ? keepGoing : undefined}
        footer={
          shown.footer ? (
            <>
              <Button intent="secondary" onClick={() => setLive(false)}>
                {FOOTER.secondary}
              </Button>
              <Button ref={keepGoing} onClick={() => setLive(false)}>
                {FOOTER.primary}
              </Button>
            </>
          ) : undefined
        }
      >
        {body ? (
          <p>You&apos;ve answered 6 of 9 questions: where, when and who is travelling.</p>
        ) : undefined}
      </Dialog>
    </section>
  );
}
