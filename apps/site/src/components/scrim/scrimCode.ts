// A scrim, and the side panel the docs put in front of it, as HTML markup and React code.
// The playground, the static examples and the copy buttons all use these, and
// scrimCode.test.tsx checks the HTML against what the React component renders.

export interface ScrimConfig {
  open: boolean;
  /** A click on the scrim closes the surface. */
  dismissible: boolean;
}

/** The scrim alone. */
export const toHtml = (cfg: Pick<ScrimConfig, 'open'>) =>
  `<div class="cai-scrim" aria-hidden="true"${cfg.open ? '' : ' hidden'}></div>`;

/** A scrim behind a side panel, with the state that opens and closes both. */
export function toReact(cfg: ScrimConfig): string {
  const dismiss = cfg.dismissible ? ' onDismiss={() => setOpen(false)}' : '';
  return `import { Scrim } from '@sanketux/react';
import { useState } from 'react';

const [open, setOpen] = useState(${cfg.open});

<Scrim open={open}${dismiss} />
<aside className="filters" role="dialog" aria-modal="true" aria-label="Filters" hidden={!open}>
  …
</aside>`;
}

/** The same, for an HTML page: the markup and the script that opens and closes it. */
export function panelHtml(cfg: ScrimConfig): string {
  return `${toHtml(cfg)}
<aside class="filters" role="dialog" aria-modal="true" aria-label="Filters"${cfg.open ? '' : ' hidden'}>
  …
</aside>`;
}

export const toScript = (cfg: Pick<ScrimConfig, 'dismissible'>) => `<script>
  // Opens a surface over a scrim: the page behind goes inert and focus moves in. Escape${cfg.dismissible ? ' and a\n  // click on the scrim close it' : ' closes it'}; focus goes back to what opened it.
  const scrim = document.querySelector('.cai-scrim');
  const page = document.querySelector('main');
  let surface, opener;

  function openSurface(panel) {
    surface = panel;
    opener = document.activeElement;
    scrim.hidden = false;
    surface.hidden = false;
    page.inert = true;
    surface.querySelector('button, a, input, [tabindex]')?.focus();
  }

  function closeSurface() {
    if (!surface) return;
    scrim.hidden = true;
    surface.hidden = true;
    page.inert = false;
    opener?.focus();
    surface = null;
  }

  document.addEventListener('keydown', (e) => e.key === 'Escape' && closeSurface());${cfg.dismissible ? "\n  scrim.addEventListener('click', closeSurface);" : ''}
</script>`;
