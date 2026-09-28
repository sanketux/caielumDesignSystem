import { Stepper, StepperRow } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  rowHtml,
  rowsReact,
  toHtml,
  toReact,
  toScript,
  type StepperRowConfig,
} from './stepperCode';

type Kind = 'row' | 'bare';
const KINDS: Kind[] = ['row', 'bare'];
const KIND_NAMES: Record<Kind, string> = { row: 'Stepper row', bare: 'Stepper' };

export default function StepperPlayground() {
  const [kind, setKind] = useState<Kind>('row');
  const [label, setLabel] = useState('Adults');
  const [sublabel, setSublabel] = useState('12 years and above');
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(9);
  const [value, setValue] = useState(2);
  const [disabled, setDisabled] = useState(false);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const hi = Math.max(min, max);
  const current = Math.min(hi, Math.max(min, value));
  const cfg: StepperRowConfig = {
    id: 'adults',
    label: label.trim() || 'Adults',
    sublabel: sublabel.trim() || undefined,
    value: current,
    min,
    max: hi,
    disabled,
    name: kind === 'row' ? 'adults' : undefined,
  };
  const code =
    lang === 'react'
      ? kind === 'row'
        ? rowsReact(cfg)
        : toReact(cfg)
      : `${kind === 'row' ? rowHtml(cfg) : toHtml(cfg)}\n\n${toScript()}`;
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page, and add the script once.';
  const limit = (n: string, fallback: number) => {
    const parsed = Number.parseInt(n, 10);
    return Number.isNaN(parsed) ? fallback : Math.max(0, Math.min(99, parsed));
  };
  const stepper = {
    value: current,
    onValueChange: setValue,
    min,
    max: hi,
    disabled,
  };

  return (
    <section className="playground" aria-label="Stepper playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {current <= min
                ? 'At min: minus looks unavailable but keeps focus.'
                : current >= hi
                  ? 'At max: plus looks unavailable but keeps focus.'
                  : 'Press the buttons, or Tab to them and press Space.'}
            </span>
          </div>
          <div className="pg-stage">
            {kind === 'row' ? (
              <StepperRow
                className="sp-row"
                label={cfg.label}
                sublabel={cfg.sublabel}
                {...stepper}
              />
            ) : (
              <Stepper aria-label={cfg.label} {...stepper} />
            )}
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Component"
            value={kind}
            options={KINDS}
            names={KIND_NAMES}
            onChange={setKind}
          />
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-label">
              {kind === 'row' ? 'Label' : 'Label (aria-label)'}
            </label>
            <input
              id="pg-label"
              className="pg-input"
              type="text"
              maxLength={40}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          {kind === 'row' && (
            <div className="pg-control">
              <label className="pg-control-label" htmlFor="pg-sublabel">
                Sublabel
              </label>
              <input
                id="pg-sublabel"
                className="pg-input"
                type="text"
                maxLength={60}
                value={sublabel}
                onChange={(e) => setSublabel(e.target.value)}
              />
            </div>
          )}
          <div className="pg-control sp-limits">
            <label className="pg-control-label" htmlFor="pg-min">
              Min
            </label>
            <input
              id="pg-min"
              className="pg-input"
              type="number"
              min={0}
              max={99}
              value={min}
              onChange={(e) => setMin(limit(e.target.value, 0))}
            />
            <label className="pg-control-label" htmlFor="pg-max">
              Max
            </label>
            <input
              id="pg-max"
              className="pg-input"
              type="number"
              min={0}
              max={99}
              value={max}
              onChange={(e) => setMax(limit(e.target.value, 9))}
            />
          </div>
          <div className="pg-control">
            <span className="pg-control-label">State</span>
            <div className="pg-chips">
              <Toggle on={disabled} label="Disabled" onClick={() => setDisabled(!disabled)} />
            </div>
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
