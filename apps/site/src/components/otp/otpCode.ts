// One description of an OTP input, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// otpCode.test.tsx checks the HTML against what the React component renders.

export type OtpStatus = 'default' | 'verifying' | 'error' | 'success';

export interface OtpConfig {
  id: string;
  length?: number;
  /** The digits typed so far. */
  value?: string;
  status?: OtpStatus;
  /** Where the code went. It names the field. */
  prompt?: string;
  /** Shows the Change link after the prompt. */
  change?: boolean;
  /** The line under the boxes. */
  message?: string;
  /** Keeps the message line when it is empty. On unless set to false. */
  showMessage?: boolean;
  /** The resend countdown, such as "Resend in 23s". */
  countdown?: string;
  /** Shows the Resend code link. */
  resend?: boolean;
  disabled?: boolean;
  /** Names the field when there is no prompt. */
  label?: string;
}

export const PROMPT = 'Enter the code sent to +91 98220 00000.';
export const SAMPLE = '482913';

export const STATUSES: OtpStatus[] = ['default', 'verifying', 'error', 'success'];
export const STATUS_NAMES: Record<OtpStatus, string> = {
  default: 'Default',
  verifying: 'Verifying',
  error: 'Error',
  success: 'Success',
};

/** Phosphor circle-notch, regular, as the component's spinner draws it. */
const CIRCLE_NOTCH =
  'M232,128a104,104,0,0,1-208,0c0-41,23.81-78.36,60.66-95.27a8,8,0,0,1,6.68,14.54C60.15,61.59,40,93.27,40,128a88,88,0,0,0,176,0c0-34.73-20.15-66.41-51.34-80.73a8,8,0,0,1,6.68-14.54C208.19,49.64,232,87,232,128Z';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxString = (s: string) => (s.includes('"') ? `{${JSON.stringify(s)}}` : `"${s}"`);
const digitsOnly = (s: string) => s.replace(/\D/g, '');

/** The markup. `focus` adds the docs-only class that shows keyboard focus without a keyboard. */
export function toHtml(cfg: OtpConfig, options: { focus?: boolean } = {}): string {
  const length = cfg.length ?? 6;
  const code = digitsOnly(cfg.value ?? '').slice(0, length);
  const status = cfg.status ?? 'default';
  const hasMessage = !!cfg.message;
  const showMessage = cfg.showMessage !== false || hasMessage || status === 'verifying';
  const active = Math.min(code.length, length - 1);

  const classes = ['cai-otp'];
  if (status === 'verifying') classes.push('cai-otp--verifying');
  if (status === 'success') classes.push('cai-otp--success');

  const input = [
    `class="cai-otp__input${options.focus ? ' pseudo-focus' : ''}"`,
    `id="${cfg.id}"`,
    'type="text"',
    'inputmode="numeric"',
    'autocomplete="one-time-code"',
    `maxlength="${length}"`,
    `pattern="[0-9]{${length}}"`,
    'spellcheck="false"',
  ];
  if (code) input.push(`value="${code}"`);
  if (status === 'verifying' || status === 'success') input.push('readonly');
  if (cfg.disabled) input.push('disabled');
  input.push(
    cfg.prompt
      ? `aria-labelledby="${cfg.id}-prompt"`
      : `aria-label="${escapeHtml(cfg.label ?? 'Verification code')}"`,
  );
  if (status === 'error') input.push('aria-invalid="true"');
  if (hasMessage) input.push(`aria-describedby="${cfg.id}-message"`);

  const lines = [`<div class="${classes.join(' ')}">`];
  if (cfg.prompt) {
    lines.push(
      '  <p class="cai-otp__prompt">',
      `    <span class="cai-otp__prompt-text" id="${cfg.id}-prompt">${escapeHtml(cfg.prompt)}</span>`,
    );
    if (cfg.change) {
      lines.push(
        `    <button type="button" class="cai-otp__link" aria-describedby="${cfg.id}-prompt">Change</button>`,
      );
    }
    lines.push('  </p>');
  }
  lines.push(
    '  <div class="cai-otp__field">',
    `    <input ${input.join(' ')}>`,
    '    <div class="cai-otp__boxes" aria-hidden="true">',
    ...Array.from({ length }, (_, i) => {
      const box = ['cai-otp__box'];
      if (i < code.length) box.push('cai-otp__box--filled');
      if (i === active) box.push('cai-otp__box--active');
      return `      <span class="${box.join(' ')}">${code[i] ?? ''}</span>`;
    }),
    '    </div>',
    '  </div>',
  );
  if (showMessage) {
    lines.push(
      `  <p class="cai-otp__message" id="${cfg.id}-message" aria-live="polite">`,
      `    <span class="cai-icon cai-icon--sm cai-otp__spinner" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor"><path d="${CIRCLE_NOTCH}"></path></svg></span>`,
    );
    if (hasMessage) lines.push(`    ${escapeHtml(cfg.message!)}`);
    lines.push('  </p>');
  }
  if (cfg.countdown || cfg.resend) {
    lines.push('  <p class="cai-otp__resend">');
    if (cfg.countdown) {
      lines.push(`    <span class="cai-otp__countdown">${escapeHtml(cfg.countdown)}</span>`);
    }
    if (cfg.resend)
      lines.push('    <button type="button" class="cai-otp__link">Resend code</button>');
    lines.push('  </p>');
  }
  lines.push('</div>');
  return lines.join('\n');
}

/**
 * The script an HTML page needs: it keeps the boxes in step with the input, spreads a pasted code
 * across them and keeps the caret after the last digit.
 */
export function toScript(): string {
  return [
    '<script>',
    "  document.querySelectorAll('.cai-otp').forEach((otp) => {",
    "    const input = otp.querySelector('.cai-otp__input');",
    "    const boxes = otp.querySelectorAll('.cai-otp__box');",
    '    const show = () => {',
    '      const code = input.value;',
    '      boxes.forEach((box, i) => {',
    "        box.textContent = code[i] ?? '';",
    "        box.classList.toggle('cai-otp__box--filled', i < code.length);",
    "        box.classList.toggle('cai-otp__box--active', i === Math.min(code.length, boxes.length - 1));",
    '      });',
    '    };',
    '    const set = (code) => {',
    "      input.value = code.replace(/\\D/g, '').slice(0, boxes.length);",
    '      show();',
    '    };',
    "    input.addEventListener('input', () => set(input.value));",
    '    // A pasted code replaces what is there, so it lands in every box.',
    "    input.addEventListener('paste', (event) => {",
    '      if (input.readOnly || input.disabled) return;',
    "      const pasted = event.clipboardData.getData('text').replace(/\\D/g, '');",
    '      if (!pasted) return;',
    '      event.preventDefault();',
    '      set(pasted.length >= boxes.length ? pasted : input.value + pasted);',
    "      input.dispatchEvent(new Event('input', { bubbles: true }));",
    '    });',
    '    // The caret stays after the last digit, where the active box is.',
    '    const toEnd = () => input.setSelectionRange(input.value.length, input.value.length);',
    "    ['focus', 'click', 'keyup', 'select'].forEach((type) => input.addEventListener(type, toEnd));",
    '    show();',
    '  });',
    '</script>',
  ].join('\n');
}

/** A complete snippet: the import and the field. Handlers are named for the page to write. */
export function toReact(cfg: OtpConfig): string {
  const status = cfg.status ?? 'default';
  const props: string[] = [];
  if (cfg.length && cfg.length !== 6) props.push(`length={${cfg.length}}`);
  if (cfg.prompt) props.push(`prompt=${jsxString(cfg.prompt)}`);
  else if (cfg.label && cfg.label !== 'Verification code')
    props.push(`label=${jsxString(cfg.label)}`);
  if (cfg.prompt && cfg.change) props.push('onChangeNumber={editNumber}');
  if (status === 'default' && !cfg.disabled) props.push('onComplete={verify}');
  if (status !== 'default') props.push(`status="${status}"`);
  if (cfg.message) props.push(`message=${jsxString(cfg.message)}`);
  if (cfg.showMessage === false) props.push('showMessage={false}');
  if (cfg.countdown) props.push(`countdown=${jsxString(cfg.countdown)}`);
  if (cfg.resend) props.push('onResend={resend}');
  if (cfg.disabled) props.push('disabled');
  const body = props.length ? `<OtpInput\n  ${props.join('\n  ')}\n/>` : '<OtpInput />';
  return `import { OtpInput } from '@sanketux/react';\n\n${body}`;
}

/** The docs page's own copy of toScript, for the pictures, so they can be typed in too. */
export function enhance(otp: Element): void {
  const input = otp.querySelector<HTMLInputElement>('.cai-otp__input');
  const boxes = Array.from(otp.querySelectorAll<HTMLElement>('.cai-otp__box'));
  if (!input || !boxes.length) return;
  const show = () => {
    const code = input.value;
    boxes.forEach((box, i) => {
      box.textContent = code[i] ?? '';
      box.classList.toggle('cai-otp__box--filled', i < code.length);
      box.classList.toggle('cai-otp__box--active', i === Math.min(code.length, boxes.length - 1));
    });
  };
  const set = (code: string) => {
    input.value = digitsOnly(code).slice(0, boxes.length);
    show();
  };
  input.addEventListener('input', () => set(input.value));
  input.addEventListener('paste', (event) => {
    if (input.readOnly || input.disabled) return;
    const pasted = digitsOnly(event.clipboardData?.getData('text') ?? '');
    if (!pasted) return;
    event.preventDefault();
    set(pasted.length >= boxes.length ? pasted : input.value + pasted);
  });
  const toEnd = () => input.setSelectionRange(input.value.length, input.value.length);
  for (const type of ['focus', 'click', 'keyup', 'select']) input.addEventListener(type, toEnd);
}
