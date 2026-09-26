import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import {
  CONTENTS,
  isInteractionState,
  STATE_NAMES,
  STATES,
  toHtml,
  toReact,
  type FieldConfig,
} from './inputFieldCode';

const capitalise = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** The real markup, which the parity test keeps identical to what React renders. */
function Preview({ cfg }: { cfg: FieldConfig }) {
  return (
    <div className="pg-field" dangerouslySetInnerHTML={{ __html: toHtml(cfg, { pseudo: true }) }} />
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  names,
  columns,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  names?: Partial<Record<T, string>>;
  columns?: number;
}) {
  return (
    <div className="pg-control">
      <span className="pg-control-label">{label}</span>
      <div
        className="pg-seg"
        role="group"
        aria-label={label}
        style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
      >
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
          >
            {names?.[option] ?? capitalise(option)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({
  on,
  label,
  onClick,
}: {
  on: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="chip" aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  );
}

export default function InputFieldPlayground() {
  const [cfg, setCfg] = useState<FieldConfig>({
    id: 'pg-email',
    label: 'Email',
    type: 'email',
    placeholder: 'name@example.com',
    value: 'asha.rao@example.com',
    content: 'empty',
    state: 'default',
    required: true,
    prefix: null,
    leadingIcon: null,
    trailingIcon: null,
    helperText: 'We reply within a day.',
    error: 'Enter an email like name@example.com.',
    showMessage: true,
  });
  const [view, setView] = useState<'single' | 'states'>('single');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  useEffect(() => mirrorPseudoStates(), []);
  const update = (patch: Partial<FieldConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const shown = useMemo(() => ({ ...cfg, label: cfg.label.trim() || 'Label' }), [cfg]);
  const code = lang === 'react' ? toReact(shown) : toHtml(shown);
  const note = isInteractionState(cfg.state)
    ? `${STATE_NAMES[cfg.state!]} is automatic. Nothing to add.`
    : lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Input field playground">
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
                on={!!cfg.required}
                label="Required"
                onClick={() => update({ required: !cfg.required })}
              />
              <Toggle
                on={!!cfg.prefix}
                label="Prefix"
                onClick={() =>
                  update(
                    cfg.prefix
                      ? {
                          prefix: null,
                          type: 'email',
                          label: 'Email',
                          placeholder: 'name@example.com',
                          value: 'asha.rao@example.com',
                        }
                      : {
                          prefix: '+91',
                          type: 'tel',
                          label: 'Phone',
                          placeholder: '98765 43210',
                          value: '98765 43210',
                        },
                  )
                }
              />
              <Toggle
                on={!!cfg.leadingIcon}
                label="Leading icon"
                onClick={() => update({ leadingIcon: cfg.leadingIcon ? null : 'mail' })}
              />
              <Toggle
                on={!!cfg.trailingIcon}
                label="Trailing icon"
                onClick={() => update({ trailingIcon: cfg.trailingIcon ? null : 'calendar' })}
              />
              <Toggle
                on={cfg.showMessage !== false}
                label="Message"
                onClick={() =>
                  update(
                    cfg.showMessage === false
                      ? { showMessage: true, helperText: 'We reply within a day.' }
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
