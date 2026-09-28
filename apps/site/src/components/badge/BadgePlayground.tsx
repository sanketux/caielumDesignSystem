import { Badge } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon, type IconKey } from '../button/icons';
import { Segmented } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  INTENT_NAMES,
  INTENTS,
  toHtml,
  toReact,
  type BadgeConfig,
  type BadgeIntent,
} from './badgeCode';

type IconChoice = 'none' | IconKey;
const ICON_CHOICES: IconChoice[] = ['none', 'star', 'verified', 'clock', 'tag'];
const ICON_NAMES: Partial<Record<IconChoice, string>> = {
  none: 'None',
  star: 'Star',
  verified: 'Seal',
  clock: 'Clock',
  tag: 'Tag',
};

export default function BadgePlayground() {
  const [intent, setIntent] = useState<BadgeIntent>('positive');
  const [icon, setIcon] = useState<IconChoice>('none');
  const [label, setLabel] = useState('Confirmed');
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const cfg: BadgeConfig = {
    intent,
    label: label.trim() || 'Label',
    icon: icon === 'none' ? null : icon,
  };
  const code = lang === 'react' ? toReact(cfg) : toHtml(cfg);
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Badge playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              A label, not a control: it has no hover, pressed or focus state.
            </span>
          </div>
          <div className="pg-stage">
            <div className="bd-stage">
              <Badge intent={cfg.intent} icon={cfg.icon ? <Icon name={cfg.icon} /> : undefined}>
                {cfg.label}
              </Badge>
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Intent"
            value={intent}
            options={INTENTS}
            names={INTENT_NAMES}
            columns={2}
            onChange={setIntent}
          />
          <Segmented
            label="Icon"
            value={icon}
            options={ICON_CHOICES}
            names={ICON_NAMES}
            columns={3}
            onChange={setIcon}
          />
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
            Keep it to one to three words. Type a long label to see the 200px cap end it in an
            ellipsis.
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
