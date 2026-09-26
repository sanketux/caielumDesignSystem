import { Listbox, type ListboxMode } from '@caielum/react';
import { useMemo, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Icon } from '../button/icons';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  DESTINATIONS,
  MODE_NAMES,
  MODES,
  TIERS,
  TRIP_TYPES,
  toReact,
  type ListConfig,
} from './listboxCode';

const EXAMPLES: Record<ListboxMode, { label: string; options: ListConfig['options'] }> = {
  single: { label: 'Destination', options: DESTINATIONS },
  'single-radio': { label: 'Tier', options: TIERS },
  multi: { label: 'Trip type', options: TRIP_TYPES },
};

/** A live listbox. Select will join it here, so both pages show the field and its list together. */
export default function ListboxPlayground() {
  const [mode, setMode] = useState<ListboxMode>('single');
  const [meta, setMeta] = useState(true);
  const [icons, setIcons] = useState(false);
  const [disabledRow, setDisabledRow] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [single, setSingle] = useState<string | null>(null);
  const [several, setSeveral] = useState<string[]>([]);

  const example = EXAMPLES[mode];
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
  const cfg: ListConfig = {
    label: example.label,
    mode,
    options,
    emptyHint: empty ? 'Try a different spelling or place' : undefined,
  };
  const code = toReact(cfg);
  const picked = mode === 'multi' ? several.join(', ') : single;

  return (
    <section className="playground" aria-label="Listbox playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {picked
                ? `Picked: ${picked}`
                : 'Tab into the list, then use the arrows, Home, End and letters.'}
            </span>
          </div>
          <div className="pg-stage">
            <div className="pg-frame pg-frame--list">
              {mode === 'multi' ? (
                <Listbox
                  key={mode}
                  label={example.label}
                  mode="multi"
                  options={live}
                  value={several}
                  onChange={setSeveral}
                  emptyHint={cfg.emptyHint}
                />
              ) : (
                <Listbox
                  key={mode}
                  label={example.label}
                  mode={mode}
                  options={live}
                  value={single}
                  onChange={setSingle}
                  emptyHint={cfg.emptyHint}
                />
              )}
            </div>
          </div>
        </div>

        <div className="pg-controls">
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
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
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
        </div>
      </div>

      <div className="pg-code" data-code-panel>
        <div className="pg-code-bar">
          <div className="pg-code-tabs" role="group" aria-label="Code format">
            <button type="button" aria-pressed="true">
              React
            </button>
          </div>
          <span className="pg-code-note">Import styles.css once at your app root.</span>
          <CopyButton text={code} />
        </div>
        <pre>
          <code dangerouslySetInnerHTML={{ __html: highlight(code, 'react') }} />
        </pre>
      </div>
    </section>
  );
}
