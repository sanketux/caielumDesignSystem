import { Divider } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  ORIENTATIONS,
  VARIANTS,
  toHtml,
  toReact,
  type DividerConfig,
  type Orientation,
  type Variant,
} from './dividerCode';

const ORIENTATION_NAMES: Record<Orientation, string> = {
  horizontal: 'Horizontal',
  vertical: 'Vertical',
};
const VARIANT_NAMES: Record<Variant, string> = { solid: 'Solid', dashed: 'Dashed' };

export default function DividerPlayground() {
  const [orientation, setOrientation] = useState<Orientation>('horizontal');
  const [variant, setVariant] = useState<Variant>('solid');
  const [labelled, setLabelled] = useState(true);
  const [text, setText] = useState('or');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const cfg: DividerConfig = {
    orientation,
    variant,
    label: labelled ? text.trim() || 'or' : undefined,
  };
  const code = lang === 'react' ? toReact(cfg) : toHtml(cfg);
  const divider = <Divider orientation={orientation} variant={variant} label={cfg.label} />;

  return (
    <section className="playground" aria-label="Divider playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {orientation === 'vertical'
                ? 'Vertical: it stretches to the height of the row it sits in.'
                : 'Horizontal: it spans the width of its container.'}
            </span>
          </div>
          <div className="pg-stage">
            {orientation === 'vertical' ? (
              <div className="dv-row">
                <div className="dv-option">
                  <b>Kochi</b>
                  <small>Fly in</small>
                </div>
                {divider}
                <div className="dv-option">
                  <b>Munnar</b>
                  <small>Drive up</small>
                </div>
              </div>
            ) : (
              <div className="dv-column">
                <span className="dv-button">Continue with Google</span>
                {divider}
                <span className="dv-button">Continue with email</span>
              </div>
            )}
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Orientation"
            value={orientation}
            options={ORIENTATIONS}
            names={ORIENTATION_NAMES}
            onChange={setOrientation}
          />
          <Segmented
            label="Style"
            value={variant}
            options={VARIANTS}
            names={VARIANT_NAMES}
            onChange={setVariant}
          />
          <div className="pg-control">
            <span className="pg-control-label">Label</span>
            <div className="pg-chips">
              <Toggle
                on={labelled}
                label="Text between the rules"
                onClick={() => setLabelled(!labelled)}
              />
            </div>
          </div>
          {labelled && (
            <div className="pg-control">
              <label className="pg-control-label" htmlFor="pg-divider-label">
                Label text
              </label>
              <input
                id="pg-divider-label"
                className="pg-input"
                type="text"
                maxLength={24}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
          )}
          <p className="pg-hint">
            Without a label it is an &lt;hr&gt;, a separator to screen readers. With one it is text
            between two rules, so the label is read.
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
