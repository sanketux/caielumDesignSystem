import { addDays, DatePicker, formatShort, todayDate, type DateRange } from '@sanketux/react';
import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import { mirrorPseudoStates } from '../page/pseudoStates';
import { DEMO, toReact, type PickerConfig } from './datePickerCode';

/** An example rule for the playground. Each product sets its own. */
const DAYS_AHEAD = 15;

/** A live picker on today's real date. */
export default function DatePickerPlayground() {
  const [months, setMonths] = useState<1 | 2>(1);
  const [layout, setLayout] = useState<'auto' | 'side-by-side' | 'stacked'>('auto');
  const [earliest, setEarliest] = useState(true);
  const [dates, setDates] = useState<DateRange>({ start: null, end: null });

  useEffect(() => mirrorPseudoStates(), []);
  const minDate = useMemo(() => addDays(todayDate(), DAYS_AHEAD), []);

  const cfg: PickerConfig = {
    months,
    layout,
    label: 'Travel dates',
    daysAhead: earliest ? DAYS_AHEAD : null,
    note: earliest ? DEMO.note : undefined,
  };
  const code = toReact(cfg);

  return (
    <section className="playground" aria-label="Date picker playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note">
              {dates.start
                ? `Picked: ${dates.start}${dates.end ? ` to ${dates.end}` : ''}`
                : 'Pick two dates. Try the arrow keys and Page Up / Page Down.'}
            </span>
          </div>
          <div className="pg-stage">
            <div className="pg-frame pg-frame--picker">
              <DatePicker
                key={`${months}-${layout}-${earliest}`}
                months={months}
                layout={layout}
                label="Travel dates"
                minDate={earliest ? minDate : undefined}
                value={dates}
                onChange={setDates}
                note={earliest ? `You can pick dates from ${formatShort(minDate)}.` : undefined}
              />
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="Months"
            value={months === 1 ? 'one' : 'two'}
            options={['one', 'two'] as const}
            columns={2}
            names={{ one: 'One', two: 'Two' }}
            onChange={(v) => setMonths(v === 'one' ? 1 : 2)}
          />
          {months === 2 && (
            <Segmented
              label="Layout"
              value={layout}
              options={['auto', 'side-by-side', 'stacked'] as const}
              columns={3}
              names={{ auto: 'Auto', 'side-by-side': 'Side by side', stacked: 'Stacked' }}
              onChange={setLayout}
            />
          )}
          <div className="pg-control">
            <span className="pg-control-label">Limits</span>
            <div className="pg-chips">
              <Toggle on={earliest} label="Earliest date" onClick={() => setEarliest(!earliest)} />
              <button
                type="button"
                className="chip"
                disabled={!dates.start}
                onClick={() => setDates({ start: null, end: null })}
              >
                Clear dates
              </button>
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
