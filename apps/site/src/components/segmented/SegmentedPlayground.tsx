import { SegmentedControl } from '@sanketux/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import { DATES, TIERS, toHtml, toReact, type SegmentedConfig } from './segmentedCode';

type Width = 'desktop' | 'tablet' | 'phone';
const WIDTHS: Width[] = ['desktop', 'tablet', 'phone'];
const WIDTH_NAMES: Record<Width, string> = {
  desktop: 'Desktop 920',
  tablet: 'Tablet 720',
  phone: 'Phone 344',
};
const PIXELS: Record<Width, number> = { desktop: 920, tablet: 720, phone: 344 };

/**
 * Draws the control at a real width, so it lays itself out as it would there, and scales it
 * down to fit the stage.
 */
function useFit(width: number) {
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(width);
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setRoom(entry!.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { stage, scale: Math.min(1, room / width) };
}

type Count = '2' | '3' | '4';
const COUNTS: Count[] = ['2', '3', '4'];
const COUNT_NAMES: Record<Count, string> = { '2': 'Two', '3': 'Three', '4': 'Four' };

export default function SegmentedPlayground() {
  const [width, setWidth] = useState<Width>('phone');
  const { stage, scale } = useFit(PIXELS[width]);
  const [count, setCount] = useState<Count>('4');
  const [prices, setPrices] = useState(true);
  const [disabledOption, setDisabledOption] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [value, setValue] = useState<string>('standard');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  // The pages' still pictures of hover and focus use the docs-only pseudo classes.
  useEffect(() => mirrorPseudoStates(), []);

  const options = useMemo(() => {
    const list = count === '2' ? DATES : count === '3' ? TIERS.slice(0, 3) : TIERS;
    return list.map((o, i) => ({
      ...o,
      sublabel: prices ? o.sublabel : undefined,
      disabled: disabledOption && i === list.length - 1 ? true : undefined,
    }));
  }, [count, prices, disabledOption]);
  const label = count === '2' ? 'Dates' : 'Hotel tier';
  const chosen = options.some((o) => o.value === value) ? value : options[0]!.value;

  const cfg: SegmentedConfig = {
    label,
    name: count === '2' ? 'dates' : 'tier',
    options,
    value: chosen,
    disabled,
  };
  const code = lang === 'react' ? toReact(cfg) : toHtml(cfg);
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Native radios: no script needed.';

  return (
    <section className="playground" aria-label="Segmented control playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {scale < 1
                ? `Drawn ${PIXELS[width]} wide, shown at ${Math.round(scale * 100)}%.`
                : `Drawn ${PIXELS[width]} wide.`}{' '}
              Under 480px, two columns.
            </span>
          </div>
          <div className="pg-stage">
            <div className="sg-fit" ref={stage}>
              <div className="sg-scaled" style={{ width: PIXELS[width], zoom: scale }}>
                <SegmentedControl
                  key={`${count}-${prices}`}
                  label={label}
                  name="playground"
                  options={options}
                  value={chosen}
                  onChange={setValue}
                  disabled={disabled}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Width"
            value={width}
            options={WIDTHS}
            names={WIDTH_NAMES}
            columns={3}
            onChange={setWidth}
          />
          <Segmented
            label="Options"
            value={count}
            options={COUNTS}
            names={COUNT_NAMES}
            columns={3}
            onChange={setCount}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts and states</span>
            <div className="pg-chips">
              <Toggle on={prices} label="Prices" onClick={() => setPrices(!prices)} />
              <Toggle
                on={disabledOption}
                label="Last one disabled"
                onClick={() => setDisabledOption(!disabledOption)}
              />
              <Toggle on={disabled} label="Disabled" onClick={() => setDisabled(!disabled)} />
            </div>
          </div>
          <p className="pg-hint">
            Hover and focus come from using it. Tab in, then use the arrow keys. Two options have no
            prices: they are dates, not tiers.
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
