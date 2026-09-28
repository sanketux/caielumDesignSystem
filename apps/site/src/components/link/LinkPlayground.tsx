import { Link } from '@sanketux/react';
import { useEffect, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import { sentenceHtml, toReact, type LinkConfig } from './linkCode';

type State = 'default' | 'hover' | 'visited' | 'focus' | 'disabled';
const STATES: State[] = ['default', 'hover', 'visited', 'focus', 'disabled'];
const STATE_NAMES: Record<State, string> = {
  default: 'Default',
  hover: 'Hover',
  visited: 'Visited',
  focus: 'Focus',
  disabled: 'Disabled',
};

type Text = 'md' | 'sm' | 'lg';
const TEXTS: Text[] = ['lg', 'md', 'sm'];
const TEXT_NAMES: Record<Text, string> = { lg: 'Body lg', md: 'Body md', sm: 'Body sm' };

const SENTENCE: [string, string] = ['Hotels may be swapped for the same category or better. ', '.'];

export default function LinkPlayground() {
  const [state, setState] = useState<State>('default');
  const [text, setText] = useState<Text>('md');
  const [icon, setIcon] = useState(false);
  const [label, setLabel] = useState('Read the full itinerary');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  useEffect(() => mirrorPseudoStates(), []);

  const cfg: LinkConfig = {
    label: label.trim() || 'Link',
    href: icon ? 'https://www.keralatourism.org' : '/itinerary',
    icon: icon ? 'external' : null,
    newTab: icon,
    disabled: state === 'disabled',
  };
  const pseudo = state === 'hover' || state === 'visited' || state === 'focus' ? state : null;
  const code = lang === 'react' ? toReact(cfg, SENTENCE) : sentenceHtml(cfg, SENTENCE);
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Link playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {pseudo
                ? `Showing ${STATE_NAMES[state].toLowerCase()} without the pointer or keyboard.`
                : 'It takes the size of the sentence around it.'}
            </span>
          </div>
          <div className="pg-stage">
            <p className={`lk-sentence lk-sentence--${text}`}>
              {SENTENCE[0]}
              <Link
                href={cfg.href}
                target={cfg.newTab ? '_blank' : undefined}
                rel={cfg.newTab ? 'noreferrer' : undefined}
                disabled={cfg.disabled}
                icon={cfg.icon ? <Icon name={cfg.icon} /> : undefined}
                className={pseudo ? `pseudo-${pseudo}` : undefined}
                onClick={(e) => e.preventDefault()}
              >
                {cfg.label}
              </Link>
              {SENTENCE[1]}
            </p>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="State"
            value={state}
            options={STATES}
            names={STATE_NAMES}
            columns={3}
            onChange={setState}
          />
          <Segmented
            label="Text around it"
            value={text}
            options={TEXTS}
            names={TEXT_NAMES}
            onChange={setText}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              <Toggle on={icon} label="Icon, for another site" onClick={() => setIcon(!icon)} />
            </div>
          </div>
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-label">
              Label
            </label>
            <input
              id="pg-label"
              className="pg-input"
              type="text"
              maxLength={60}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <p className="pg-hint">
            Clicks are stopped here so the page stays put. Say where the link goes, not "click
            here".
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
