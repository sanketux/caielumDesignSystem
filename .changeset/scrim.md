---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Scrim from the Figma library: the dimmed layer behind a modal surface that cannot be a `<dialog>`, such as a side panel. It covers the window in surface.bg.scrim (warm near-black at 60%, as Dialog's and Bottom sheet's backdrops), sits at z-index 100, fades in over 200ms and out over 150ms (at once with reduced motion), and stops the page behind scrolling while it shows. It is hidden from screen readers. `@sanketux/react` exports `Scrim` (open, onDismiss). `@sanketux/web` adds the `cai-scrim` class, shown and hidden with the hidden attribute.
