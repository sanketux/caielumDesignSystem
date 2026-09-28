import { Accordion } from '@sanketux/react';
import { useEffect, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import { FAQ, toHtml, toReact, toScript, type AccordionConfig } from './accordionCode';

type Count = 'one' | 'three';
const COUNTS: Count[] = ['one', 'three'];
const COUNT_NAMES: Record<Count, string> = { one: 'One section', three: 'Three, as an FAQ' };

export default function AccordionPlayground() {
  const [count, setCount] = useState<Count>('three');
  const [single, setSingle] = useState(false);
  const [startOpen, setStartOpen] = useState(true);
  const [title, setTitle] = useState(FAQ[0]!.title);
  const [open, setOpen] = useState<Record<string, boolean>>({ included: true });
  const [lang, setLang] = useState<'react' | 'html'>('react');

  // The page's still picture of keyboard focus uses the docs-only pseudo classes.
  useEffect(() => mirrorPseudoStates(), []);

  const items = (count === 'one' ? FAQ.slice(0, 1) : FAQ).map((item, i) => ({
    ...item,
    title: i === 0 ? title.trim() || 'Title' : item.title,
    open: startOpen && i === 0,
  }));
  const cfg: AccordionConfig = { items, single: single && count === 'three' };
  const code = lang === 'react' ? toReact(cfg) : [toHtml(cfg), toScript(cfg)].join('\n\n');
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'A few lines of script open and close it.';

  const toggle = (id: string, next: boolean) =>
    setOpen((current) => (cfg.single ? { [id]: next } : { ...current, [id]: next }));

  return (
    <section className="playground" aria-label="Accordion playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">Click a question, or Tab to it and press Enter.</span>
          </div>
          <div className="pg-stage">
            <div className="ac-stack">
              {items.map((item) => (
                <Accordion
                  key={item.id}
                  id={`pg-${item.id}`}
                  title={item.title}
                  open={!!open[item.id]}
                  onOpenChange={(next) => toggle(item.id, next)}
                >
                  <p>{item.body}</p>
                </Accordion>
              ))}
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Sections"
            value={count}
            options={COUNTS}
            names={COUNT_NAMES}
            onChange={setCount}
          />
          <div className="pg-control">
            <span className="pg-control-label">Behaviour</span>
            <div className="pg-chips">
              <Toggle
                on={startOpen}
                label="First one open"
                onClick={() => {
                  setStartOpen(!startOpen);
                  setOpen({ included: !startOpen });
                }}
              />
              {count === 'three' && (
                <Toggle
                  on={single}
                  label="One at a time"
                  onClick={() => {
                    setSingle(!single);
                    setOpen({ included: startOpen });
                  }}
                />
              )}
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-title">
              First title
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
            Sections open on their own unless one at a time is on. The content animates its height;
            with reduced motion it opens at once.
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
