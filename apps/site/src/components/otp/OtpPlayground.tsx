import { OtpInput } from '@sanketux/react';
import { useEffect, useRef, useState } from 'react';
import { CopyButton } from '../button/ButtonPlayground';
import { Segmented, Toggle } from '../input-field/InputFieldPlayground';
import { highlight } from '../page/highlight';
import {
  PROMPT,
  SAMPLE,
  toHtml,
  toReact,
  toScript,
  type OtpConfig,
  type OtpStatus,
} from './otpCode';

type State = OtpStatus | 'disabled';
const STATES: State[] = ['default', 'verifying', 'error', 'success', 'disabled'];
const STATE_NAMES: Record<State, string> = {
  default: 'Default',
  verifying: 'Verifying',
  error: 'Error',
  success: 'Success',
  disabled: 'Disabled',
};

type Breakpoint = 'desktop' | 'tablet' | 'mobile';
const BREAKPOINTS: Breakpoint[] = ['desktop', 'tablet', 'mobile'];
const BREAKPOINT_NAMES: Record<Breakpoint, string> = {
  desktop: 'Desktop',
  tablet: 'Tablet',
  mobile: 'Mobile',
};

const MESSAGES: Record<State, string> = {
  default: 'The code expires in 10 minutes.',
  verifying: 'Checking the code',
  error: 'That code is not right. Check it, or ask for a new one.',
  success: 'Verified. Your itinerary is downloading.',
  disabled: 'Enter your mobile number first.',
};

const WAIT = 30;

export default function OtpPlayground() {
  const [state, setState] = useState<State>('default');
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('desktop');
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(WAIT);
  const [showPrompt, setShowPrompt] = useState(true);
  const [showChange, setShowChange] = useState(true);
  const [showMessage, setShowMessage] = useState(true);
  const [showResend, setShowResend] = useState(true);
  const [note, setNote] = useState(`Type any six digits. ${SAMPLE} is the right code.`);
  const [lang, setLang] = useState<'react' | 'html'>('react');
  const check = useRef<number | undefined>(undefined);

  // The countdown is the page's job. It runs until it reaches 0, then Resend code takes over.
  useEffect(() => {
    if (seconds <= 0 || state === 'success') return undefined;
    const tick = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(tick);
  }, [seconds, state]);

  useEffect(() => () => window.clearTimeout(check.current), []);

  const pick = (next: State) => {
    window.clearTimeout(check.current);
    setState(next);
    if (next === 'default' || next === 'disabled') setCode('');
    else setCode(SAMPLE);
  };

  const verify = (full: string) => {
    setState('verifying');
    setNote('Checking…');
    check.current = window.setTimeout(() => {
      const right = full === SAMPLE;
      setState(right ? 'success' : 'error');
      setNote(right ? 'The right code: success.' : `Not ${SAMPLE}: the error, with Resend code.`);
    }, 1200);
  };

  const resend = () => {
    window.clearTimeout(check.current);
    setCode('');
    setState('default');
    setSeconds(WAIT);
    setNote('A new code was sent. The countdown starts again.');
  };

  const status: OtpStatus = state === 'disabled' ? 'default' : state;
  // Resend code is offered once the countdown ends, and straight away on an error.
  const canResend = showResend && (seconds <= 0 || state === 'error') && state !== 'success';
  const countdown =
    showResend && seconds > 0 && state !== 'success' ? `Resend in ${seconds}s` : undefined;

  const cfg: OtpConfig = {
    id: 'otp',
    status,
    prompt: showPrompt ? PROMPT : undefined,
    change: showPrompt && showChange,
    message: showMessage ? MESSAGES[state] : undefined,
    showMessage,
    countdown: showResend && state !== 'success' ? 'Resend in 23s' : undefined,
    resend: showResend && state === 'error',
    disabled: state === 'disabled',
  };
  const snippet =
    lang === 'react'
      ? toReact(cfg)
      : [toHtml({ ...cfg, value: status === 'default' ? '' : SAMPLE }), toScript()].join('\n\n');
  const codeNote =
    lang === 'react'
      ? 'Your page writes verify, resend and editNumber.'
      : 'A few lines of script fill the boxes.';

  return (
    <section className="playground" aria-label="OTP input playground">
      <div className="pg-top">
        <div className="pg-stage-wrap">
          <div className="pg-stage-bar">
            <span className="pg-stage-note" aria-live="polite">
              {note}
            </span>
          </div>
          <div className="pg-stage">
            <div className={`otp-frame otp-frame--${breakpoint}`}>
              <OtpInput
                id="pg-otp"
                value={code}
                onChange={(next) => {
                  setCode(next);
                  if (state === 'error') setState('default');
                }}
                onComplete={verify}
                status={status}
                disabled={state === 'disabled'}
                prompt={cfg.prompt}
                onChangeNumber={
                  cfg.change
                    ? () => setNote('Change: the page goes back to the number.')
                    : undefined
                }
                message={cfg.message}
                showMessage={showMessage}
                countdown={countdown}
                onResend={canResend ? resend : undefined}
              />
            </div>
          </div>
        </div>

        <div className="pg-controls">
          <Segmented
            label="State"
            value={state}
            options={STATES}
            names={STATE_NAMES}
            columns={3}
            onChange={pick}
          />
          <Segmented
            label="Breakpoint"
            value={breakpoint}
            options={BREAKPOINTS}
            names={BREAKPOINT_NAMES}
            onChange={setBreakpoint}
          />
          <div className="pg-control">
            <span className="pg-control-label">Parts</span>
            <div className="pg-chips">
              <Toggle on={showPrompt} label="Prompt" onClick={() => setShowPrompt(!showPrompt)} />
              {showPrompt && (
                <Toggle on={showChange} label="Change" onClick={() => setShowChange(!showChange)} />
              )}
              <Toggle
                on={showMessage}
                label="Message"
                onClick={() => setShowMessage(!showMessage)}
              />
              <Toggle on={showResend} label="Resend" onClick={() => setShowResend(!showResend)} />
            </div>
          </div>
          <p className="pg-hint">
            The size follows the screen: 56, 52 or 44 boxes. Here the breakpoint is forced so you
            can see each one. Paste a code and it fills every box.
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
