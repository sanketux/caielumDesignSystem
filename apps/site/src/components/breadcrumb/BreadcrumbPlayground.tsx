import { Breadcrumb } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { toHtml, toReact, toScript, TRAIL, type BreadcrumbConfig } from './breadcrumbCode';

type Levels = '2' | '3' | '4' | 'truncated' | 'back';
const LEVELS: Levels[] = ['2', '3', '4', 'truncated', 'back'];
const LEVEL_NAMES: Record<Levels, string> = {
  '2': '2',
  '3': '3',
  '4': '4',
  truncated: 'Truncated',
  back: 'Back link',
};

/** Figma's five variants, as configurations. */
function configFor(levels: Levels, current: string): BreadcrumbConfig {
  const page = { label: current };
  const above = TRAIL.slice(0, 4);
  switch (levels) {
    case '2':
      return { items: [above[0]!, page] };
    case '3':
      return { items: [above[0]!, above[1]!, page] };
    case '4':
      return { items: [above[0]!, above[1]!, above[2]!, page] };
    case 'truncated':
      return { items: [...above, page], maxItems: 3 };
    case 'back':
      return { items: [above[0]!, above[1]!, page], variant: 'back' };
  }
}

const NOTES: Record<Levels, string> = {
  '2': 'The links go nowhere here. On a page, each opens its level.',
  '3': 'The links go nowhere here. On a page, each opens its level.',
  '4': 'Four levels is the most to show at once. Longer trails are truncated.',
  truncated: 'Press the ellipsis to show the two levels it stands for.',
  back: 'On a narrow screen, one link to the level above.',
};

export default function BreadcrumbPlayground() {
  const [levels, setLevels] = useState<Levels>('3');
  const [current, setCurrent] = useState(TRAIL[4]!.label);
  const [rtl, setRtl] = useState(false);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const cfg = configFor(levels, current.trim() || 'Kerala Backwaters & Hills Escape');
  const html = toHtml(cfg);
  const code = lang === 'react' ? toReact(cfg) : cfg.maxItems ? `${html}\n\n${toScript()}` : html;
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : cfg.maxItems
        ? 'Link caielum.css once per page. The script is for the ellipsis.'
        : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Breadcrumb playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">{NOTES[levels]}</span>
          </div>
          {/* The sample links point at pages this site does not have. */}
          <div className="pg-stage" onClickCapture={(e) => e.preventDefault()}>
            <div className="bc-stage" dir={rtl ? 'rtl' : undefined}>
              <Breadcrumb
                // A new variant starts collapsed again.
                key={levels}
                items={cfg.items}
                maxItems={cfg.maxItems}
                variant={cfg.variant}
              />
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Levels"
            value={levels}
            options={LEVELS}
            names={LEVEL_NAMES}
            columns={3}
            onChange={setLevels}
          />
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-bc-current">
              Current page
            </label>
            <input
              id="pg-bc-current"
              className="pg-input"
              type="text"
              maxLength={80}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </div>
          <div className="pg-control">
            <span className="pg-control-label">Direction</span>
            <div className="pg-chips">
              <Toggle on={rtl} label="Right to left" onClick={() => setRtl(!rtl)} />
            </div>
          </div>
          <p className="pg-hint">
            The last level is the page you are on: semibold, not a link, and marked as the current
            page for screen readers. The carets are drawn by the stylesheet, so they are not read.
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
