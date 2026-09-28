// One description of a tooltip on an icon button, turned into HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// tooltipCode.test.tsx checks the HTML against what the React component renders.
import { toHtml as buttonHtml } from '../button/buttonCode';
import { ICONS, type IconKey } from '../button/icons';

export type Placement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipConfig {
  label: string;
  placement: Placement;
  /** The icon button it describes: its name and icon. */
  trigger: { label: string; icon: IconKey };
  /** Ties the button to the tooltip. React makes its own. */
  id: string;
}

export const PLACEMENTS: Placement[] = ['top', 'bottom', 'left', 'right'];
export const PLACEMENT_NAMES: Record<Placement, string> = {
  top: 'Top',
  bottom: 'Bottom',
  left: 'Left',
  right: 'Right',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsxAttr = (s: string) => (/["{}\\]/.test(s) ? `{${JSON.stringify(s)}}` : `"${s}"`);

export function toHtml(cfg: TooltipConfig): string {
  const button = buttonHtml({
    intent: 'tertiary',
    size: 'sm',
    content: 'icon',
    label: cfg.trigger.label,
    icon: cfg.trigger.icon,
  }).replace('type="button"', `type="button" aria-describedby="${escapeHtml(cfg.id)}"`);
  const classes = ['cai-tooltip'];
  if (cfg.placement !== 'top') classes.push(`cai-tooltip--${cfg.placement}`);
  return `<span class="cai-tooltip-anchor">
${button.replace(/^/gm, '  ')}
  <span class="${classes.join(' ')}" id="${escapeHtml(cfg.id)}" role="tooltip">${escapeHtml(cfg.label)}</span>
</span>`;
}

export function toReact(cfg: TooltipConfig): string {
  const icon = ICONS[cfg.trigger.icon].component;
  const placement = cfg.placement === 'top' ? '' : ` placement="${cfg.placement}"`;
  return `import { IconButton, Tooltip } from '@sanketux/react';
import { ${icon} } from '@phosphor-icons/react';

<Tooltip label=${jsxAttr(cfg.label)}${placement}>
  <IconButton intent="tertiary" size="sm" icon={<${icon} />} aria-label=${jsxAttr(cfg.trigger.label)} />
</Tooltip>`;
}

/** For HTML pages: Escape hides a showing tooltip until the pointer leaves or focus moves. */
export const toScript = () => `<script>
  // Escape hides a showing tooltip until the pointer leaves it or focus moves.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    for (const anchor of document.querySelectorAll(
      '.cai-tooltip-anchor:hover, .cai-tooltip-anchor:focus-within',
    )) anchor.classList.add('cai-tooltip-anchor--dismissed');
  });
  for (const anchor of document.querySelectorAll('.cai-tooltip-anchor')) {
    const reset = () => anchor.classList.remove('cai-tooltip-anchor--dismissed');
    anchor.addEventListener('mouseleave', reset);
    anchor.addEventListener('focusout', reset);
  }
</script>`;
