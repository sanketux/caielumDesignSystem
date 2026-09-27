import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import { STATE_NAMES, STATES, toHtml, toReact, type SwitchConfig } from './switchCode';

/**
 * The real markup, which the parity test keeps identical to what React renders. The markup keeps
 * the setting it started with, and later changes go through the input, so the element stays in
 * place and slides as it does on a real page, rather than being redrawn in its new position.
 */
function Preview({ cfg, onToggle }: { cfg: SwitchConfig; onToggle?: (checked: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [first] = useState(cfg.checked);
  const html = toHtml({ ...cfg, checked: first }, { pseudo: true });
  useLayoutEffect(() => {
    const input = ref.current?.querySelector('input');
    if (input) input.checked = !!cfg.checked;
  }, [html, cfg.checked]);
  return (
    <div
      ref={ref}
      className="pg-field pg-field--check"
      onChange={(e) => onToggle?.((e.target as HTMLInputElement).checked)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default function SwitchPlayground() {
  const [cfg, setCfg] = useState<SwitchConfig>({
    label: 'This is my WhatsApp number',
    checked: true,
    state: 'default',
    hideLabel: false,
  });
  const [view, setView] = useState<'single' | 'states'>('single');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  useEffect(() => mirrorPseudoStates(), []);
  const update = (patch: Partial<SwitchConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const shown = useMemo(() => ({ ...cfg, label: cfg.label.trim() || 'Label' }), [cfg]);
  const code = lang === 'react' ? toReact(shown) : toHtml(shown);
  const interaction = cfg.state === 'hover' || cfg.state === 'focus';
  const note = interaction
    ? `${STATE_NAMES[cfg.state!]} is automatic. Nothing to add.`
    : lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Switch playground">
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
            {view === 'single' && cfg.state !== 'disabled' && (
              <span className="pg-stage-note">Click it, or Tab to it and press Space.</span>
            )}
          </div>
          <div className="pg-stage">
            {view === 'single' ? (
              <div className="pg-frame pg-frame--check">
                <Preview cfg={shown} onToggle={(checked) => update({ checked })} />
              </div>
            ) : (
              <div className="pg-check-states">
                {[false, true].map((checked) =>
                  STATES.map((state) => (
                    <div className="pg-state" key={`${state}-${checked}`}>
                      <Preview cfg={{ ...shown, state, checked }} />
                      <small>
                        {STATE_NAMES[state]}
                        {checked ? ', on' : ', off'}
                      </small>
                    </div>
                  )),
                )}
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
            columns={2}
            onChange={(state) => {
              update({ state });
              setView('single');
            }}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              <Toggle
                on={!!cfg.checked}
                label="On"
                onClick={() => update({ checked: !cfg.checked })}
              />
              <Toggle
                on={!cfg.hideLabel}
                label="Show label"
                onClick={() => update({ hideLabel: !cfg.hideLabel })}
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
              maxLength={40}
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
