import { IconButton, Tooltip } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  PLACEMENT_NAMES,
  PLACEMENTS,
  toHtml,
  toReact,
  toScript,
  type Placement,
  type TooltipConfig,
} from './tooltipCode';

export default function TooltipPlayground() {
  const [placement, setPlacement] = useState<Placement>('top');
  const [label, setLabel] = useState('Same category or better');
  const [pinned, setPinned] = useState(true);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const cfg: TooltipConfig = {
    label: label.trim() || 'Tooltip',
    placement,
    id: 'tip-similar',
    trigger: { label: 'About “or similar”', icon: 'info' },
  };
  const code = lang === 'react' ? toReact(cfg) : `${toHtml(cfg)}\n\n${toScript()}`;
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. The script is for Escape.';

  return (
    <section className="playground" aria-label="Tooltip playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {pinned
                ? 'Pinned open to show it. Unpin to try hover, focus and Escape.'
                : 'Rest the pointer on the button, or Tab to it. Escape hides it.'}
            </span>
          </div>
          <div className="pg-stage">
            <p className="tt-line">
              Taj Malabar or similar
              <Tooltip
                label={cfg.label}
                placement={placement}
                className={pinned ? 'tt-open' : undefined}
              >
                <IconButton
                  intent="tertiary"
                  size="sm"
                  icon={<Icon name="info" />}
                  aria-label={cfg.trigger.label}
                />
              </Tooltip>
            </p>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Placement"
            value={placement}
            options={PLACEMENTS}
            names={PLACEMENT_NAMES}
            columns={2}
            onChange={setPlacement}
          />
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-label">
              Label
            </label>
            <input
              id="pg-label"
              className="pg-input"
              type="text"
              maxLength={120}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <div className="pg-control">
            <span className="pg-control-label">Preview</span>
            <div className="pg-chips">
              <Toggle on={pinned} label="Pinned open" onClick={() => setPinned(!pinned)} />
            </div>
          </div>
          <p className="pg-hint">
            A few words that clarify, never anything people need: phones have no hover, so nobody
            sees it there. Past 240 wide it wraps.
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
