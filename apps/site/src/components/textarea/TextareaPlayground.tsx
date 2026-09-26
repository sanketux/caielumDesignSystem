import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import {
  CONTENTS,
  isInteractionState,
  STATE_NAMES,
  STATES,
  toHtml,
  toReact,
  type TextareaConfig,
} from './textareaCode';

/** The real markup, which the parity test keeps identical to what React renders. */
function Preview({ cfg }: { cfg: TextareaConfig }) {
  return (
    <div className="pg-field" dangerouslySetInnerHTML={{ __html: toHtml(cfg, { pseudo: true }) }} />
  );
}

const HELPER = 'Optional. Anything that would help us plan.';

export default function TextareaPlayground() {
  const [cfg, setCfg] = useState<TextareaConfig>({
    id: 'pg-requests',
    label: 'Special requests',
    placeholder: 'Dates you cannot move, dietary needs, anyone travelling with reduced mobility',
    value: 'Vegetarian meals for two of us, and a ground-floor room for my father.',
    content: 'empty',
    state: 'default',
    required: false,
    helperText: HELPER,
    error: 'Tell us a little about what you need.',
    showMessage: true,
  });
  const [view, setView] = useState<'single' | 'states'>('single');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  useEffect(() => mirrorPseudoStates(), []);
  const update = (patch: Partial<TextareaConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const shown = useMemo(() => ({ ...cfg, label: cfg.label.trim() || 'Label' }), [cfg]);
  const code = lang === 'react' ? toReact(shown) : toHtml(shown);
  const note = isInteractionState(cfg.state)
    ? `${STATE_NAMES[cfg.state!]} is automatic. Nothing to add.`
    : lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Textarea playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <div className="seg-mini" role="group" aria-label="Show">
              <button
                type="button"
                aria-pressed={view === 'single'}
                onClick={() => setView('single')}
              >
                Preview
              </button>
              <button
                type="button"
                aria-pressed={view === 'states'}
                onClick={() => setView('states')}
              >
                All states
              </button>
            </div>
          </div>
          <div className="pg-stage">
            {view === 'single' ? (
              <div className="pg-frame pg-frame--field">
                <Preview cfg={shown} />
              </div>
            ) : (
              <div className="pg-field-states">
                {STATES.map((state) => (
                  <div className="pg-state" key={state}>
                    <Preview cfg={{ ...shown, state, id: `pg-${state}` }} />
                    <small>{STATE_NAMES[state]}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="State"
            value={cfg.state ?? 'default'}
            options={STATES}
            names={STATE_NAMES}
            columns={3}
            onChange={(state) => {
              update({ state });
              setView('single');
            }}
          />
          <Segmented
            label="Content"
            value={cfg.content}
            options={CONTENTS}
            columns={2}
            names={{ empty: 'Empty', filled: 'Filled' }}
            onChange={(content) => update({ content })}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              <Toggle
                on={cfg.hideLabel !== true}
                label="Label"
                onClick={() => update({ hideLabel: !cfg.hideLabel })}
              />
              <Toggle
                on={!!cfg.required}
                label="Required"
                onClick={() => update({ required: !cfg.required })}
              />
              <Toggle
                on={cfg.showMessage !== false}
                label="Message"
                onClick={() =>
                  update(
                    cfg.showMessage === false
                      ? { showMessage: true, helperText: HELPER }
                      : { showMessage: false, helperText: null },
                  )
                }
              />
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-label">
              Label
            </label>
            <input
              id="pg-label"
              className="pg-input"
              type="text"
              maxLength={32}
              value={cfg.label}
              onChange={(e) => update({ label: e.target.value })}
            />
          </div>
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
