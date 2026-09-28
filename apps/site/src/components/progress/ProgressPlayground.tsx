import { Button, Progress } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { toHtml, toReact, valueTextOf, type ProgressConfig } from './progressCode';

type Count = '3' | '5' | '8';
const COUNTS: Count[] = ['3', '5', '8'];
const COUNT_NAMES: Record<Count, string> = { '3': '3', '5': '5', '8': '8 · Figma' };

export default function ProgressPlayground() {
  const [count, setCount] = useState<Count>('8');
  const [value, setValue] = useState(3);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const steps = Number(count);
  const cfg: ProgressConfig = { label: 'Trip builder', value, steps };
  const code = lang === 'react' ? toReact(cfg) : toHtml(cfg);
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script unless the step changes on the page.';

  const pickCount = (next: Count) => {
    setCount(next);
    setValue((v) => Math.min(v, Number(next)));
  };

  return (
    <section className="playground" aria-label="Progress playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              Back and Next move the bar, as the trip builder does. The fill grows to its new width.
            </span>
          </div>
          <div className="pg-stage">
            <div className="pr-flow">
              <p className="pr-count" aria-hidden="true">
                {valueTextOf(cfg)}
              </p>
              <Progress label={cfg.label} value={value} steps={steps} />
              <div className="pr-nav">
                <Button
                  intent="secondary"
                  size="sm"
                  disabled={value === 0}
                  onClick={() => setValue(value - 1)}
                >
                  Back
                </Button>
                <Button size="sm" disabled={value === steps} onClick={() => setValue(value + 1)}>
                  Next
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Steps"
            value={count}
            options={COUNTS}
            names={COUNT_NAMES}
            columns={3}
            onChange={pickCount}
          />
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-progress-value">
              Steps done: {value} of {steps}
            </label>
            <input
              id="pg-progress-value"
              className="pr-range"
              type="range"
              min={0}
              max={steps}
              step={1}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
            />
          </div>
          <p className="pg-hint">
            Figma draws eight segments, for the trip builder&rsquo;s eight questions. In code the
            count is a prop. A step&rsquo;s segment fills as someone starts it, so the first
            question shows one.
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
