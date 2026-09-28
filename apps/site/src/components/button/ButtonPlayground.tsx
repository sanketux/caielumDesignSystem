import { Button, IconButton } from '@sanketux/react';
import { useEffect, useMemo, useState } from 'react';
import { copyText } from '../page/clipboard';
import { highlight, type Lang } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import {
  INTENTS,
  isInteractionState,
  LOADING_SCRIPT,
  NO_SCRIPT,
  pseudoClass,
  SIZES,
  STATES,
  toHtml,
  toReact,
  type ButtonConfig,
  type State,
} from './buttonCode';
import { Icon } from './icons';

const STATE_LABEL: Record<State, string> = {
  default: 'Default',
  hover: 'Hover',
  pressed: 'Pressed',
  focus: 'Focus',
  loading: 'Loading',
  disabled: 'Disabled',
};

const capitalise = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** The real component, configured. Interaction states are shown with docs-only classes. */
function Preview({ cfg }: { cfg: ButtonConfig }) {
  const common = {
    intent: cfg.intent,
    size: cfg.size,
    loading: cfg.state === 'loading',
    disabled: cfg.state === 'disabled',
    className: pseudoClass(cfg.state),
  };
  if (cfg.content === 'icon') {
    return (
      <IconButton {...common} icon={<Icon name={cfg.icon ?? 'arrow'} />} aria-label={cfg.label} />
    );
  }
  return (
    <Button
      {...common}
      iconLeft={cfg.iconLeft ? <Icon name={cfg.iconLeft} /> : undefined}
      iconRight={cfg.iconRight ? <Icon name={cfg.iconRight} /> : undefined}
    >
      {cfg.label}
    </Button>
  );
}

function Segmented<T extends string>({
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

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'selected'>('idle');
  useEffect(() => {
    if (status === 'idle') return;
    const timer = setTimeout(() => setStatus('idle'), 1800);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <button
      type="button"
      className={`copy-btn${status === 'copied' ? ' is-done' : ''}`}
      onClick={async (event) => {
        const source = event.currentTarget.closest('[data-code-panel]')?.querySelector('code');
        setStatus((await copyText(text, source)) ? 'copied' : 'selected');
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h9" />
      </svg>
      <span aria-live="polite">
        {status === 'copied' ? 'Copied' : status === 'selected' ? 'Selected, press ⌘C' : label}
      </span>
    </button>
  );
}

export default function ButtonPlayground() {
  const [cfg, setCfg] = useState<ButtonConfig>({
    intent: 'primary',
    size: 'md',
    content: 'label',
    label: 'Send enquiry',
    state: 'default',
    iconLeft: null,
    iconRight: null,
    icon: 'arrow',
  });
  const [view, setView] = useState<'single' | 'states'>('single');
  const [width, setWidth] = useState<'fill' | '390' | '744'>('fill');
  const [lang, setLang] = useState<Lang>('react');

  useEffect(() => mirrorPseudoStates(), []);

  const update = (patch: Partial<ButtonConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const iconOnly = cfg.content === 'icon';
  // What the preview and the code use: the typed label, or a fallback while the field is empty.
  const shown = useMemo(() => ({ ...cfg, label: cfg.label.trim() || 'Button' }), [cfg]);

  const code = useMemo(() => {
    if (lang === 'react') return toReact(shown);
    if (lang === 'html') return toHtml(shown);
    return shown.state === 'loading' ? LOADING_SCRIPT : NO_SCRIPT;
  }, [shown, lang]);

  const note = (() => {
    if (isInteractionState(cfg.state) && lang !== 'js') {
      return `${STATE_LABEL[cfg.state!]} is automatic. Nothing to add.`;
    }
    if (lang === 'react') return 'Import styles.css once at your app root.';
    if (lang === 'html') return 'Link caielum.css once per page.';
    return cfg.state === 'loading'
      ? 'Needed for loading in plain HTML.'
      : 'React never needs this.';
  })();

  return (
    <section className="playground" aria-label="Button playground">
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
            <div className="pg-width" role="group" aria-label="Preview width">
              <span>Width</span>
              <div className="seg-mini">
                {(['fill', '390', '744'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={width === w}
                    onClick={() => setWidth(w)}
                  >
                    {w === 'fill' ? 'Fill' : w}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="pg-stage">
            <div>
              <div
                className={`pg-frame${width === 'fill' ? '' : ' is-device'}`}
                style={width === 'fill' ? undefined : { width: `min(${width}px, 100%)` }}
              >
                {view === 'single' ? (
                  <Preview cfg={shown} />
                ) : (
                  <div className="pg-states">
                    {STATES.map((state) => (
                      <div className="pg-state" key={state}>
                        <Preview cfg={{ ...shown, state }} />
                        <small>{STATE_LABEL[state]}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {width !== 'fill' && (
                <p className="pg-caption">
                  {width === '390' ? 'Mobile, 390px wide' : 'Tablet, 744px wide'}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Intent"
            value={cfg.intent}
            options={INTENTS}
            columns={2}
            onChange={(intent) => update({ intent })}
          />
          <Segmented
            label="Size"
            value={cfg.size}
            options={SIZES}
            columns={4}
            names={{ xs: 'xs', sm: 'sm', md: 'md', lg: 'lg' }}
            onChange={(size) => update({ size })}
          />
          <Segmented
            label="State"
            value={cfg.state ?? 'default'}
            options={STATES}
            columns={3}
            onChange={(state) => {
              update({ state });
              setView('single');
            }}
          />
          <div className="pg-control">
            <Segmented
              label="Content"
              value={cfg.content}
              options={['label', 'icon'] as const}
              columns={2}
              names={{ label: 'Label', icon: 'Icon only' }}
              onChange={(content) => update({ content })}
            />
            <div className="pg-chips">
              <button
                type="button"
                className="chip"
                aria-pressed={!!cfg.iconLeft}
                disabled={iconOnly}
                onClick={() => update({ iconLeft: cfg.iconLeft ? null : 'plus' })}
              >
                Leading icon
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={!!cfg.iconRight}
                disabled={iconOnly}
                onClick={() => update({ iconRight: cfg.iconRight ? null : 'arrow' })}
              >
                Trailing icon
              </button>
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-label">
              {iconOnly ? 'Accessible name (aria-label)' : 'Label'}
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
            {(['react', 'html', 'js'] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
                {l === 'react' ? 'React' : l.toUpperCase()}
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
