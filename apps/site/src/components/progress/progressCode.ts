// One description of a progress bar, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// progressCode.test.tsx checks the HTML against what the React component renders.

export interface ProgressConfig {
  label: string;
  /** Steps done. */
  value: number;
  /** Segments. Eight unless given. */
  steps?: number;
  /** Words for the value other than "Step 3 of 8". */
  valueText?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);

/** The fill's width: steps done over steps, as the React component works it out. */
export const fillWidth = (value: number, steps = 8) =>
  `${Math.round((value / steps) * 1e5) / 1e3}%`;

export const valueTextOf = (cfg: ProgressConfig) =>
  cfg.valueText ?? `Step ${cfg.value} of ${cfg.steps ?? 8}`;

/** The markup, with the bar and its fill on separate lines. */
export function toHtml(cfg: ProgressConfig): string {
  const steps = cfg.steps ?? 8;
  const style = steps === 8 ? '' : ` style="--cai-progress-steps:${steps}"`;
  return `<div class="cai-progress" role="progressbar" aria-label="${escapeHtml(cfg.label)}" aria-valuemin="0" aria-valuemax="${steps}" aria-valuenow="${cfg.value}" aria-valuetext="${escapeHtml(valueTextOf(cfg))}"${style}>
  <span class="cai-progress__fill" style="inline-size:${fillWidth(cfg.value, steps)}"></span>
</div>`;
}

/** The JSX for one bar, with no import line. */
export function progressJsx(cfg: ProgressConfig): string {
  const props = [`label=${jsxAttr(cfg.label)}`, `value={${cfg.value}}`];
  if (cfg.steps !== undefined && cfg.steps !== 8) props.push(`steps={${cfg.steps}}`);
  if (cfg.valueText !== undefined) props.push(`valueText=${jsxAttr(cfg.valueText)}`);
  return `<Progress ${props.join(' ')} />`;
}

/** A complete snippet: the import and the bar. */
export const toReact = (cfg: ProgressConfig) =>
  `import { Progress } from '@sanketux/react';\n\n${progressJsx(cfg)}`;

/** For HTML pages that move between steps without reloading: one function sets the step. */
export const toScript = () => `<script>
  // Moves a bar to a step. Its fill grows to the new width.
  function setProgress(bar, value, valueText) {
    const steps = Number(bar.getAttribute('aria-valuemax'));
    const done = Math.min(steps, Math.max(0, Math.round(value)));
    bar.setAttribute('aria-valuenow', done);
    bar.setAttribute('aria-valuetext', valueText ?? 'Step ' + done + ' of ' + steps);
    bar.querySelector('.cai-progress__fill').style.inlineSize = (done / steps) * 100 + '%';
  }
</script>`;
