import { BottomSheet, Button, Radio } from '@sanketux/react';
import { useMemo, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  SIZE_NAMES,
  SIZES,
  toHtml,
  toPreview,
  toReact,
  toScript,
  toTrigger,
  type SheetConfig,
} from './bottomSheetCode';
import { inPhone, radioGroup, STAYS, TIERS } from './sheetExamples';

const ID = 'tier-sheet';
const SUBTITLE = 'Every tier is a full trip. The difference is where you stay.';

export default function BottomSheetPlayground() {
  const [cfg, setCfg] = useState<SheetConfig>({
    id: ID,
    size: 'compact',
    title: 'Choose your tier',
    subtitle: SUBTITLE,
    showGrabber: true,
    footer: 'Apply',
  });
  const [lang, setLang] = useState<'react' | 'html'>('react');
  const [live, setLive] = useState(false);
  const [tier, setTier] = useState('deluxe');

  const update = (patch: Partial<SheetConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const shown = useMemo(() => ({ ...cfg, title: cfg.title.trim() || 'Title' }), [cfg]);
  // Compact holds three rows; Tall holds a list long enough to scroll.
  const choices = cfg.size === 'tall' ? STAYS : TIERS;
  const content = radioGroup(ID, 'tier', choices);

  const code =
    lang === 'react'
      ? toReact(shown, content, 'Choose tier')
      : [toTrigger(ID, 'Choose tier'), toHtml(shown, content.html), toScript(ID)].join('\n\n');
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'HTML has no drag, so the close button always shows.';

  return (
    <section className="playground" aria-label="Bottom sheet playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">A 390 by 745 phone screen</span>
            <Button size="sm" intent="secondary" onClick={() => setLive(true)}>
              Open the real sheet
            </Button>
          </div>
          <div className="pg-stage pg-stage--phone">
            <div
              className="bs-stage"
              dangerouslySetInnerHTML={{
                __html: inPhone(toPreview(shown, content.html), {
                  key: 'playground',
                  scrollTo: cfg.scrolled ? 72 : undefined,
                }),
              }}
            />
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Size"
            value={cfg.size}
            options={SIZES}
            names={SIZE_NAMES}
            onChange={(size) => update({ size })}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              <Toggle
                on={!cfg.hideHeader}
                label="Header"
                onClick={() => update({ hideHeader: !cfg.hideHeader })}
              />
              <Toggle
                on={!!cfg.subtitle}
                label="Subtitle"
                onClick={() => update({ subtitle: cfg.subtitle ? undefined : SUBTITLE })}
              />
              <Toggle
                on={!!cfg.showClose}
                label="Close"
                onClick={() => update({ showClose: !cfg.showClose })}
              />
              <Toggle
                on={cfg.showGrabber !== false}
                label="Grabber"
                onClick={() => update({ showGrabber: cfg.showGrabber === false })}
              />
              <Toggle
                on={!!cfg.footer}
                label="Footer"
                onClick={() => update({ footer: cfg.footer ? undefined : 'Apply' })}
              />
            </div>
          </div>
          <div className="pg-control">
            <span className="pg-control-label">State</span>
            <div className="pg-chips">
              <Toggle
                on={!!cfg.scrolled}
                label="Content scrolled"
                onClick={() => update({ scrolled: !cfg.scrolled })}
              />
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-title">
              Title
            </label>
            <input
              id="pg-title"
              className="pg-input"
              type="text"
              maxLength={40}
              value={cfg.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </div>
          <p className="pg-hint">
            With the grabber on, the close button shows only on keyboard focus: people drag the
            sheet down instead. With the header off, the grabber stays.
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

      <BottomSheet
        open={live}
        onClose={() => setLive(false)}
        title={shown.title}
        subtitle={shown.subtitle}
        size={shown.size}
        hideHeader={shown.hideHeader}
        showClose={shown.showClose}
        showGrabber={shown.showGrabber}
        footer={
          shown.footer ? (
            <Button size="lg" onClick={() => setLive(false)}>
              {shown.footer}
            </Button>
          ) : undefined
        }
      >
        <div className="cai-bottom-sheet__inset" role="radiogroup" aria-label={shown.title}>
          {choices.map((c) => (
            <Radio
              key={c.value}
              label={c.label}
              name="live-tier"
              value={c.value}
              checked={tier === c.value}
              onChange={() => setTier(c.value)}
            />
          ))}
        </div>
      </BottomSheet>
    </section>
  );
}
