import { Listbox, Select, type ListboxMode } from '@sanketux/react';
import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import {
  DESTINATIONS,
  MODE_NAMES,
  MODES,
  TIERS,
  TRIP_TYPES,
  toReact as listReact,
  type ListConfig,
} from '../listbox/listboxCode';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import {
  POSITION_NAMES,
  POSITIONS,
  toHtml as selectHtml,
  toReact as selectReact,
  type LabelPosition,
  type SelectConfig,
} from './selectCode';

type View = 'select' | 'listbox';
type FieldState = 'default' | 'error' | 'disabled';
const FIELD_STATES: FieldState[] = ['default', 'error', 'disabled'];
const FIELD_STATE_NAMES: Record<FieldState, string> = {
  default: 'Default',
  error: 'Error',
  disabled: 'Disabled',
};

const EXAMPLES: Record<ListboxMode, { label: string; options: ListConfig['options'] }> = {
  single: { label: 'Destination', options: DESTINATIONS },
  'single-radio': { label: 'Tier', options: TIERS },
  multi: { label: 'Trip type', options: TRIP_TYPES },
};

/**
 * One playground for Select and Listbox, on both pages: the field and the list it opens, or the
 * list on its own. The option controls apply to both.
 */
export default function SelectListboxPlayground({ start = 'select' }: { start?: View }) {
  const [view, setView] = useState<View>(start);
  // The list
  const [mode, setMode] = useState<ListboxMode>('single');
  const [meta, setMeta] = useState(true);
  const [icons, setIcons] = useState(false);
  const [disabledRow, setDisabledRow] = useState(false);
  const [empty, setEmpty] = useState(false);
  // The field
  const [position, setPosition] = useState<LabelPosition>('above');
  const [state, setState] = useState<FieldState>('default');
  const [required, setRequired] = useState(true);
  const [helper, setHelper] = useState(true);
  // What has been picked
  const [single, setSingle] = useState<string | null>(null);
  const [several, setSeveral] = useState<string[]>([]);
  const [lang, setLang] = useState<'react' | 'html'>('react');

  // The pages' still pictures of hover, focus and open use the docs-only pseudo classes.
  useEffect(() => mirrorPseudoStates(), []);

  // Select is single choice, so it always shows the Single list.
  const listMode: ListboxMode = view === 'select' ? 'single' : mode;
  const example = EXAMPLES[listMode];
  const options = useMemo<ListConfig['options']>(() => {
    if (empty) return [];
    return example.options.map((o, i) => ({
      ...o,
      meta: meta ? o.meta : undefined,
      icon: icons ? 'pin' : undefined,
      disabled: disabledRow && i === 2 ? true : undefined,
    }));
  }, [example, meta, icons, disabledRow, empty]);
  const live = options.map(({ icon, ...o }) => ({
    ...o,
    icon: icon ? <Icon name={icon} /> : undefined,
  }));

  const selectCfg: SelectConfig = {
    id: 'destination',
    label: example.label,
    labelPosition: position,
    options,
    helperText: helper ? 'We plan the whole trip around it.' : undefined,
    error: state === 'error' ? 'Choose a destination to continue' : undefined,
    required,
    disabled: state === 'disabled',
    name: 'destination',
  };
  const listCfg: ListConfig = {
    label: example.label,
    mode: listMode,
    options,
    emptyHint: empty ? 'Try a different spelling or place' : undefined,
  };

  const htmlAvailable = view === 'select';
  const shownLang = htmlAvailable ? lang : 'react';
  const code =
    view === 'listbox'
      ? listReact(listCfg)
      : shownLang === 'react'
        ? selectReact(selectCfg)
        : selectHtml(selectCfg);
  const note =
    view === 'listbox'
      ? 'Import styles.css once at your app root.'
      : shownLang === 'react'
        ? 'Opens under the field, or in a bottom sheet on phones.'
        : "A native select: the browser's own list, no script.";
  const picked = view === 'listbox' && listMode === 'multi' ? several.join(', ') : single;

  return (
    <section className="playground" aria-label="Select and Listbox playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <div className="seg-mini" role="group" aria-label="Show">
              <button
                type="button"
                aria-pressed={view === 'select'}
                onClick={() => setView('select')}
              >
                Select
              </button>
              <button
                type="button"
                aria-pressed={view === 'listbox'}
                onClick={() => setView('listbox')}
              >
                Listbox on its own
              </button>
            </div>
            <span className="pg-stage-note">
              {picked
                ? `Picked: ${picked}`
                : view === 'select'
                  ? 'Click the field, or Tab to it and press Down.'
                  : 'Tab into the list, then use the arrows, Home, End and letters.'}
            </span>
          </div>
          <div className="pg-stage">
            {view === 'select' ? (
              <div className="pg-frame pg-frame--field">
                <Select
                  key={`${position}-${empty}`}
                  label={selectCfg.label}
                  labelPosition={position}
                  options={live}
                  value={single}
                  onChange={setSingle}
                  helperText={selectCfg.helperText}
                  error={selectCfg.error}
                  required={required}
                  disabled={state === 'disabled'}
                />
              </div>
            ) : (
              <div className="pg-frame pg-frame--list">
                {listMode === 'multi' ? (
                  <Listbox
                    key={listMode}
                    label={example.label}
                    mode="multi"
                    options={live}
                    value={several}
                    onChange={setSeveral}
                    emptyHint={listCfg.emptyHint}
                  />
                ) : (
                  <Listbox
                    key={listMode}
                    label={example.label}
                    mode={listMode}
                    options={live}
                    value={single}
                    onChange={setSingle}
                    emptyHint={listCfg.emptyHint}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pg-controls">
          {view === 'select' ? (
            <>
              <Segmented
                label="Label position"
                value={position}
                options={POSITIONS}
                names={POSITION_NAMES}
                onChange={setPosition}
              />
              <Segmented
                label="State"
                value={state}
                options={FIELD_STATES}
                names={FIELD_STATE_NAMES}
                columns={3}
                onChange={setState}
              />
              <div className="pg-control">
                <span className="pg-control-label">Field</span>
                <div className="pg-chips">
                  <Toggle on={required} label="Required" onClick={() => setRequired(!required)} />
                  <Toggle on={helper} label="Helper text" onClick={() => setHelper(!helper)} />
                </div>
              </div>
            </>
          ) : (
            <Segmented
              label="Mode"
              value={mode}
              options={MODES}
              names={MODE_NAMES}
              columns={3}
              onChange={(m) => {
                setMode(m);
                setSingle(null);
                setSeveral([]);
              }}
            />
          )}
          <div className="pg-control">
            <span className="pg-control-label">Options</span>
            <div className="pg-chips">
              <Toggle on={meta} label="Meta" onClick={() => setMeta(!meta)} />
              <Toggle on={icons} label="Icons" onClick={() => setIcons(!icons)} />
              <Toggle
                on={disabledRow}
                label="Disabled row"
                onClick={() => setDisabledRow(!disabledRow)}
              />
              <Toggle on={empty} label="No options" onClick={() => setEmpty(!empty)} />
            </div>
          </div>
          <p className="pg-hint">
            {view === 'select'
              ? 'Hover, focus and open come from using it. Select is single choice, so its list is always Single.'
              : 'The same list Select opens. Single radio and Multi are for lists shown on the page.'}
          </p>
        </div>
      </div>

      <div className="pg-code" data-code-panel>
        <div className="pg-code-bar">
          <div className="pg-code-tabs" role="group" aria-label="Code format">
            {(htmlAvailable ? (['react', 'html'] as const) : (['react'] as const)).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={shownLang === l}
                onClick={() => setLang(l)}
              >
                {l === 'react' ? 'React' : 'HTML'}
              </button>
            ))}
          </div>
          <span className="pg-code-note">{note}</span>
          <CopyButton text={code} />
        </div>
        <pre>
          <code dangerouslySetInnerHTML={{ __html: highlight(code, shownLang) }} />
        </pre>
      </div>
    </section>
  );
}
