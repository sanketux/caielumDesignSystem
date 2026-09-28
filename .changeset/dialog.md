---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Dialog from the Figma library: a modal card for a decision or a short task on tablets and desktops, in three widths (sm 460, md 640, lg 820), with an optional subtitle, close button, body and footer. It is a native modal dialog, so focus stays inside, Escape asks to close it and focus returns to the trigger; a click on the backdrop does nothing. The close button is the same as Bottom sheet's. When the content is taller than the screen, the body scrolls with hairlines while content is hidden. It fades in and rises into place over 200ms; with reduced motion it only fades. `@sanketux/react` exports `Dialog` (the ref points to the dialog). `@sanketux/web` adds the `cai-dialog` classes.
