import { Avatar } from '@sanketux/react';
import { useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  PEOPLE,
  SIZE_NAMES,
  SIZES,
  toHtml,
  toReact,
  toScript,
  type AvatarConfig,
  type AvatarSize,
} from './avatarCode';

type Content = 'initials' | 'photo' | 'failed';
const CONTENTS: Content[] = ['initials', 'photo', 'failed'];
const CONTENT_NAMES: Record<Content, string> = {
  initials: 'Initials',
  photo: 'Photo',
  failed: 'Photo fails',
};
const SRC: Record<Content, string | null> = {
  initials: null,
  photo: PEOPLE.asha.src,
  failed: '/people/not-found.jpg',
};

export default function AvatarPlayground() {
  const [size, setSize] = useState<AvatarSize>('lg');
  const [content, setContent] = useState<Content>('initials');
  const [name, setName] = useState<string>(PEOPLE.asha.name);
  const [beside, setBeside] = useState(false);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  const cfg: AvatarConfig = {
    name: name.trim() || 'Asha Menon',
    size,
    src: SRC[content],
    decorative: beside,
  };
  const code =
    lang === 'react' ? toReact(cfg) : `${toHtml(cfg)}${cfg.src ? `\n\n${toScript()}` : ''}`;
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : cfg.src
        ? 'Link caielum.css once per page. The script is for photos that fail.'
        : 'Link caielum.css once per page. No script needed.';

  return (
    <section className="playground" aria-label="Avatar playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {content === 'failed'
                ? 'The photo is not found, so it is removed and the initials under it show.'
                : 'A picture of a person, not a control: it has no hover, pressed or focus state.'}
            </span>
          </div>
          <div className="pg-stage">
            <div className="av-stage">
              <Avatar name={cfg.name} size={size} src={cfg.src ?? undefined} decorative={beside} />
              {beside && <span className="av-name">{cfg.name}</span>}
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Size"
            value={size}
            options={SIZES}
            names={SIZE_NAMES}
            onChange={setSize}
          />
          <Segmented
            label="Content"
            value={content}
            options={CONTENTS}
            names={CONTENT_NAMES}
            onChange={setContent}
          />
          <div className="pg-control">
            <label className="pg-control-label" htmlFor="pg-name">
              Name
            </label>
            <input
              id="pg-name"
              className="pg-input"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="pg-control">
            <span className="pg-control-label">Context</span>
            <div className="pg-chips">
              <Toggle
                on={beside}
                label="Name written beside it"
                onClick={() => setBeside(!beside)}
              />
            </div>
          </div>
          <p className="pg-hint">
            The initials are the first letters of the first and last names. The name is the
            avatar&rsquo;s label, unless it is written beside it; then the avatar is hidden from
            screen readers so the name is not read twice.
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
