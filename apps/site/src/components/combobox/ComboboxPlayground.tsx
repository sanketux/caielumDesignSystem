import { Combobox, type ListboxOption } from '@sanketux/react';
import { useEffect, useRef, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import {
  PLACES,
  STATE_NAMES,
  STATES,
  toHtml,
  toReact,
  type ComboboxConfig,
  type ComboboxState,
} from './comboboxCode';

type Choices = 'one' | 'several';
const CHOICES: Choices[] = ['one', 'several'];
const CHOICE_NAMES: Record<Choices, string> = { one: 'One', several: 'Several' };

/** The docs' pretend server: it answers after a moment with the places that match. */
const SEARCH_DELAY = 600;

export default function ComboboxPlayground() {
  const [choices, setChoices] = useState<Choices>('one');
  const [state, setState] = useState<ComboboxState>('default');
  const [freeText, setFreeText] = useState(false);
  const [withIcon, setWithIcon] = useState(false);
  const [server, setServer] = useState(false);
  const [one, setOne] = useState<string | null>(null);
  const [several, setSeveral] = useState<string[]>([]);
  const [found, setFound] = useState<ListboxOption[]>(PLACES);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<'react' | 'html'>('react');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => mirrorPseudoStates(), []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const multiple = choices === 'several';
  const cfg: ComboboxConfig = {
    id: 'pg-destination',
    label: multiple ? 'Destinations' : 'Destination',
    multiple,
    placeholder: 'Search destinations',
    allowCustomValue: freeText && !multiple,
    leadingIcon: withIcon ? 'pin' : null,
    helperText: 'Type a place, or pick from the list.',
    state,
    name: 'destination',
  };
  const code = lang === 'react' ? toReact(cfg) : toHtml(cfg);
  const note =
    lang === 'react'
      ? 'Import styles.css once at your app root.'
      : multiple
        ? 'HTML pages get a group of Checkboxes: a datalist offers one choice.'
        : 'Link caielum.css once per page. The browser filters the datalist; no script.';

  const search = (text: string) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => {
      const q = text.trim().toLowerCase();
      setFound(PLACES.filter((o) => o.label.toLowerCase().includes(q)));
      setLoading(false);
    }, SEARCH_DELAY);
  };

  const shared = {
    id: cfg.id,
    label: cfg.label,
    placeholder: cfg.placeholder,
    helperText: cfg.helperText,
    error: state === 'error' ? 'Choose a destination from the list' : undefined,
    disabled: state === 'disabled',
    leadingIcon: withIcon ? <Icon name="pin" /> : undefined,
    options: server ? found : PLACES,
    ...(server ? { filter: false as const, loading, onInputChange: search } : {}),
  };
  const valueText = multiple
    ? several.length
      ? several.join(', ')
      : 'none'
    : one === null
      ? 'none'
      : one;

  return (
    <section className="playground" aria-label="Combobox playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              Type to filter. On a phone the field opens a sheet with its own search.
            </span>
            <span className="pg-stage-note">
              Value: <code>{valueText}</code>
            </span>
          </div>
          <div className="pg-stage">
            <div className="cb-stage">
              {multiple ? (
                <Combobox
                  key="several"
                  {...shared}
                  multiple
                  value={several}
                  onChange={setSeveral}
                />
              ) : (
                <Combobox
                  key={`one-${freeText}`}
                  {...shared}
                  allowCustomValue={freeText}
                  value={one}
                  onChange={setOne}
                />
              )}
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Choices"
            value={choices}
            options={CHOICES}
            names={CHOICE_NAMES}
            columns={2}
            onChange={setChoices}
          />
          <Segmented
            label="State"
            value={state}
            options={STATES}
            names={STATE_NAMES}
            columns={3}
            onChange={setState}
          />
          <div className="pg-control">
            <span className="pg-control-label">Options</span>
            <div className="pg-chips">
              <Toggle
                on={freeText && !multiple}
                label="Free text"
                onClick={() => setFreeText(!freeText)}
              />
              <Toggle on={withIcon} label="Icon" onClick={() => setWithIcon(!withIcon)} />
              <Toggle
                on={server}
                label="Server search"
                onClick={() => {
                  setServer(!server);
                  setFound(PLACES);
                }}
              />
            </div>
          </div>
          <p className="pg-hint">
            Without Free text only a place in the list can be chosen, and anything else typed goes
            back when you leave the field. Server search answers after {SEARCH_DELAY}ms, as a real
            one would.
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
