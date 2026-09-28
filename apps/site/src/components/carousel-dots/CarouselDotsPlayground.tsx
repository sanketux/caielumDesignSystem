import { CarouselDots, IconButton } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { SCENES, toHtml, toReact, type CarouselDotsConfig } from './carouselDotsCode';

type Count = '3' | '4' | '6';
const COUNTS: Count[] = ['3', '4', '6'];
const COUNT_NAMES: Record<Count, string> = { '3': '3', '4': '4', '6': '6 · Figma' };

export default function CarouselDotsPlayground() {
  const [count, setCount] = useState<Count>('6');
  const [active, setActive] = useState(2);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const total = Number(count);
  const cfg: CarouselDotsConfig = { active, count: total };
  const code = lang === 'react' ? toReact(cfg) : toHtml(cfg);
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script unless the slide changes on the page.';

  const pickCount = (next: Count) => {
    setCount(next);
    setActive((a) => Math.min(a, Number(next)));
  };

  return (
    <section className="playground" aria-label="Carousel dots playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              The arrows move the gallery, as the package card does. The active dot stretches.
            </span>
          </div>
          <div className="pg-stage">
            <div className="cd-gallery">
              <div className={`cd-photo cd-photo--${active}`}>
                <CarouselDots active={active} count={total} />
              </div>
              <div className="cd-bar">
                <p className="cd-caption">{SCENES[active - 1]}</p>
                <IconButton
                  intent="secondary"
                  size="sm"
                  icon={<Icon name="back" />}
                  aria-label="Previous slide"
                  disabled={active === 1}
                  onClick={() => setActive(active - 1)}
                />
                <IconButton
                  intent="secondary"
                  size="sm"
                  icon={<Icon name="arrow" />}
                  aria-label="Next slide"
                  disabled={active === total}
                  onClick={() => setActive(active + 1)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Slides"
            value={count}
            options={COUNTS}
            names={COUNT_NAMES}
            columns={3}
            onChange={pickCount}
          />
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-dots-active">
              Showing: {active} of {total}
            </label>
            <input
              id="pg-dots-active"
              className="cd-range"
              type="range"
              min={1}
              max={total}
              step={1}
              value={active}
              onChange={(e) => setActive(Number(e.target.value))}
            />
          </div>
          <p className="pg-hint">
            Figma draws six variants, one per slide, and six is the ceiling. In code the count is a
            prop. The dots sit on a dark band at the photo&rsquo;s foot, so they show on any photo.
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
