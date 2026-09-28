import { AppHeader } from '@sanketux/react';
import { useEffect, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  LOGO_SRC,
  MENU,
  normalise,
  SEARCH,
  toHtml,
  toReact,
  TYPE_NAMES,
  TYPES,
  type HeaderConfig,
  type HeaderType,
} from './appHeaderCode';

const DAYS = [
  'Day 1 · Arrive in Kochi, a walk through Fort Kochi at dusk.',
  'Day 2 · Drive to Munnar through the tea estates.',
  'Day 3 · Eravikulam National Park and the Nilgiri tahr.',
  'Day 4 · Down to Thekkady and the spice gardens.',
  'Day 5 · Board the houseboat at Alleppey.',
  'Day 6 · A morning on the backwaters, then Kochi.',
];

export default function AppHeaderPlayground() {
  const [type, setType] = useState<HeaderType>('actions');
  const [back, setBack] = useState(true);
  const [action, setAction] = useState(true);
  const [two, setTwo] = useState(false);
  const [title, setTitle] = useState('Kerala backwaters');
  const [scrolled, setScrolled] = useState(false);
  const [note, setNote] = useState(
    'Scroll the screen: the header lifts once the page is under it.',
  );
  const [lang, setLang] = useState<'react' | 'html'>('react');

  useEffect(() => {
    if (!note.startsWith('Pressed')) return undefined;
    const t = window.setTimeout(
      () => setNote('Scroll the screen: the header lifts once the page is under it.'),
      1800,
    );
    return () => window.clearTimeout(t);
  }, [note]);

  const cfg: HeaderConfig = normalise({
    type,
    title: title.trim() || 'Title',
    back,
    action: action ? 'Share' : null,
    icons: two ? [SEARCH, MENU] : [SEARCH],
  });
  const snippet = lang === 'react' ? toReact(cfg) : toHtml(cfg);
  const codeNote =
    lang === 'react'
      ? 'Your page writes goBack and the handlers.'
      : 'No script, unless it lifts on scroll.';
  const pressed = (what: string) => () => setNote(`Pressed ${what}.`);

  return (
    <section className="playground" aria-label="App header playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note" aria-live="polite">
              {note}
            </span>
          </div>
          <div className="pg-stage">
            <div
              className="ah-phone"
              onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
              // A scrolling box needs a tab stop, so keyboards can scroll it too.
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              role="region"
              aria-label="Phone screen"
            >
              <AppHeader
                sticky
                elevated={scrolled}
                titleAs="div"
                title={cfg.title}
                logo={
                  cfg.type === 'logo' ? (
                    <img src={LOGO_SRC} width={44} height={44} alt="Caielum" />
                  ) : undefined
                }
                onBack={cfg.back ? pressed('Back') : undefined}
                action={cfg.action ? { label: cfg.action, onClick: pressed('Share') } : undefined}
                icons={
                  two
                    ? [
                        {
                          icon: <Icon name="search" />,
                          label: 'Search',
                          onClick: pressed('Search'),
                        },
                        { icon: <Icon name="menu" />, label: 'Menu', onClick: pressed('Menu') },
                      ]
                    : [
                        {
                          icon: <Icon name="search" />,
                          label: 'Search',
                          onClick: pressed('Search'),
                        },
                      ]
                }
              />
              <div className="ah-screen">
                {DAYS.map((day) => (
                  <p key={day}>{day}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Type"
            value={type}
            options={TYPES}
            names={TYPE_NAMES}
            columns={1}
            onChange={setType}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              {type !== 'logo' && <Toggle on={back} label="Back" onClick={() => setBack(!back)} />}
              {type === 'actions' && (
                <Toggle on={action} label="Action" onClick={() => setAction(!action)} />
              )}
              <Toggle on={two} label="Second icon" onClick={() => setTwo(!two)} />
            </div>
          </div>
          {type !== 'logo' && (
            <div className="pg-control">
              <label className="pg-control-label" htmlFor="pg-title">
                Title
              </label>
              <input
                id="pg-title"
                className="pg-input"
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          )}
          <p className="pg-hint">
            A long title ends in an ellipsis; the actions never leave the screen. A logo screen is a
            root, so it has no back button.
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
          <span className="pg-code-note">{codeNote}</span>
          <CopyButton text={snippet} />
        </div>
        <pre>
          <code dangerouslySetInnerHTML={{ __html: highlight(snippet, lang) }} />
        </pre>
      </div>
    </section>
  );
}
