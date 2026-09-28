// One description of a stepper, or a stepper row, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// stepperCode.test.tsx checks the HTML against what the React components render.
import { iconSvg } from '../button/icons';

export interface StepperConfig {
  /** Names the group: aria-label on a bare stepper, the visible label in a row. */
  label: string;
  value: number;
  min: number;
  max?: number;
  disabled?: boolean;
  name?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}

export interface StepperRowConfig extends StepperConfig {
  sublabel?: string;
  /** Ties the labels to the stepper. React makes its own. */
  id: string;
}

const DECREMENT = 'Remove one';
const INCREMENT = 'Add one';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);

const clamp = (cfg: StepperConfig) =>
  Math.min(cfg.max ?? Number.POSITIVE_INFINITY, Math.max(cfg.min, cfg.value));

/** The stepper's markup. `names` is how the group is named: aria-label or the row's ids. */
function stepperHtml(cfg: StepperConfig, names: string): string {
  const value = clamp(cfg);
  const limits = [`data-min="${cfg.min}"`];
  if (cfg.max !== undefined) limits.push(`data-max="${cfg.max}"`);
  const button = (kind: 'decrement' | 'increment') => {
    const atLimit = kind === 'decrement' ? value <= cfg.min : value >= (cfg.max ?? Infinity);
    const label =
      kind === 'decrement' ? (cfg.decrementLabel ?? DECREMENT) : (cfg.incrementLabel ?? INCREMENT);
    const state = cfg.disabled ? ' disabled' : atLimit ? ' aria-disabled="true"' : '';
    const glyph = iconSvg(kind === 'decrement' ? 'minus' : 'plus');
    return `  <button class="cai-stepper__button cai-stepper__button--${kind}" type="button" aria-label="${escapeHtml(label)}"${state}>
    <span class="cai-icon cai-icon--sm" aria-hidden="true">${glyph}</span>
  </button>`;
  };
  const input = cfg.name
    ? `\n  <input type="hidden" name="${escapeHtml(cfg.name)}" value="${value}">`
    : '';
  return `<div class="cai-stepper" role="group" ${names} ${limits.join(' ')}>
${button('decrement')}
  <output class="cai-stepper__value" aria-live="polite"><span class="cai-stepper__digits">${value}</span></output>
${button('increment')}${input}
</div>`;
}

export function toHtml(cfg: StepperConfig): string {
  return stepperHtml(cfg, `aria-label="${escapeHtml(cfg.label)}"`);
}

export function rowHtml(cfg: StepperRowConfig): string {
  const id = escapeHtml(cfg.id);
  const names = cfg.sublabel
    ? `aria-labelledby="${id}-label" aria-describedby="${id}-sublabel"`
    : `aria-labelledby="${id}-label"`;
  const sublabel = cfg.sublabel
    ? `\n    <span class="cai-stepper-row__sublabel" id="${id}-sublabel">${escapeHtml(cfg.sublabel)}</span>`
    : '';
  return `<div class="cai-stepper-row">
  <div class="cai-stepper-row__labels">
    <span class="cai-stepper-row__label" id="${id}-label">${escapeHtml(cfg.label)}</span>${sublabel}
  </div>
${stepperHtml(cfg, names).replace(/^/gm, '  ')}
</div>`;
}

function commonProps(cfg: StepperConfig): string[] {
  const props = [`defaultValue={${clamp(cfg)}}`, `min={${cfg.min}}`];
  if (cfg.max !== undefined) props.push(`max={${cfg.max}}`);
  if (cfg.disabled) props.push('disabled');
  if (cfg.name) props.push(`name=${jsxAttr(cfg.name)}`);
  if (cfg.decrementLabel) props.push(`decrementLabel=${jsxAttr(cfg.decrementLabel)}`);
  if (cfg.incrementLabel) props.push(`incrementLabel=${jsxAttr(cfg.incrementLabel)}`);
  return props;
}

export function stepperJsx(cfg: StepperConfig): string {
  return `<Stepper aria-label=${jsxAttr(cfg.label)} ${commonProps(cfg).join(' ')} />`;
}

export function rowJsx(cfg: StepperRowConfig): string {
  const props = [`label=${jsxAttr(cfg.label)}`];
  if (cfg.sublabel) props.push(`sublabel=${jsxAttr(cfg.sublabel)}`);
  props.push(...commonProps(cfg));
  return `<StepperRow\n${props.map((p) => `  ${p}`).join('\n')}\n/>`;
}

export function toReact(cfg: StepperConfig): string {
  return `import { Stepper } from '@sanketux/react';\n\n${stepperJsx(cfg)}`;
}

export function rowsReact(...rows: StepperRowConfig[]): string {
  return `import { StepperRow } from '@sanketux/react';\n\n${rows.map(rowJsx).join('\n')}`;
}

/** For HTML pages: the buttons change the value within data-min and data-max. */
export const toScript = () => `<script>
  // Each button changes the value by one, within data-min and data-max, and fills the hidden
  // input if there is one. A cai-stepper-change event carries the new value.
  for (const stepper of document.querySelectorAll('.cai-stepper')) {
    const min = Number(stepper.dataset.min ?? 0);
    const max = stepper.dataset.max ? Number(stepper.dataset.max) : Infinity;
    const output = stepper.querySelector('.cai-stepper__value');
    const input = stepper.querySelector('input[type="hidden"]');
    const less = stepper.querySelector('.cai-stepper__button--decrement');
    const more = stepper.querySelector('.cai-stepper__button--increment');
    const limit = (button, reached) =>
      reached ? button.setAttribute('aria-disabled', 'true') : button.removeAttribute('aria-disabled');
    const step = (by) => {
      const next = Number(output.textContent) + by;
      if (less.disabled || next < min || next > max) return;
      const digits = document.createElement('span');
      digits.className = 'cai-stepper__digits';
      digits.textContent = next;
      output.dataset.direction = by > 0 ? 'up' : 'down';
      output.replaceChildren(digits);
      if (input) input.value = next;
      limit(less, next <= min);
      limit(more, next >= max);
      stepper.dispatchEvent(new CustomEvent('cai-stepper-change', { bubbles: true, detail: next }));
    };
    less.addEventListener('click', () => step(-1));
    more.addEventListener('click', () => step(1));
  }
</script>`;
