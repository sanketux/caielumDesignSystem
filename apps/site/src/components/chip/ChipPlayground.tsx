import { Chip } from '@sanketux/react';
import { useEffect, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import { THEMES, toHtml, toReact, toScript, type ChipConfig, type ChipItem } from './chipCode';

type Mode = 'several' | 'single';
const MODES: Mode[] = ['several', 'single'];
const MODE_NAMES: Record<Mode, string> = { several: 'Several', single: 'One at a time' };

const WITH_ICONS: ChipItem[] = [
  { value: 'near', label: 'Near me', icon: 'pin' },
  { value: 'saved', label: 'Saved', icon: 'heart' },
  { value: 'weekends', label: 'Weekends', icon: 'calendar' },
];

export default function ChipPlayground() {
  const [mode, setMode] = useState<Mode>('several');
  const [icons, setIcons] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [selected, setSelected] = useState<string[]>(['hills']);
  const [first, setFirst] = useState('Beaches');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  useEffect(() => mirrorPseudoStates(), []);

  const base = icons ? WITH_ICONS : THEMES;
  const chips = base.map((c, i) => (i === 0 ? { ...c, label: first.trim() || 'Label' } : c));
  const cfg: ChipConfig = {
    label: icons ? 'Filters' : 'Themes',
    chips,
    selected,
    single: mode === 'single',
    disabled,
  };
  const code = lang === 'react' ? toReact(cfg) : [toHtml(cfg), toScript(cfg)].join('\n\n');
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'A line of script flips aria-pressed.';

  const toggle = (value: string, on: boolean) => {
    if (mode === 'single') setSelected([value]);
    else setSelected((now) => (on ? [...now, value] : now.filter((v) => v !== value)));
  };

  return (
    <section className="playground" aria-label="Chip playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {disabled
                ? 'Disabled, as while results load: the selection stays readable.'
                : 'Tap a chip, or Tab to it and press Space.'}
            </span>
          </div>
          <div className="pg-stage">
            <div className="ch-row" role="group" aria-label={cfg.label}>
              {chips.map((item) => (
                <Chip
                  key={item.value}
                  selected={selected.includes(item.value)}
                  onSelectedChange={(on) => toggle(item.value, mode === 'single' ? true : on)}
                  disabled={disabled}
                  icon={item.icon ? <Icon name={item.icon} /> : undefined}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Selection"
            value={mode}
            options={MODES}
            names={MODE_NAMES}
            onChange={(next) => {
              setMode(next);
              setSelected([icons ? 'saved' : 'hills']);
            }}
          />
          <div className="pg-control">
            <span className="pg-control-label">Options</span>
            <div className="pg-chips">
              <Toggle
                on={icons}
                label="Icons"
                onClick={() => {
                  setIcons(!icons);
                  setFirst(icons ? 'Beaches' : 'Near me');
                  setSelected([icons ? 'hills' : 'saved']);
                }}
              />
              <Toggle on={disabled} label="Disabled" onClick={() => setDisabled(!disabled)} />
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-label">
              First label
            </label>
            <input
              id="pg-label"
              className="pg-input"
              type="text"
              maxLength={40}
              value={first}
              onChange={(e) => setFirst(e.target.value)}
            />
          </div>
          <p className="pg-hint">
            Several suits filters. One at a time keeps one chosen: tapping it again leaves it on.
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
