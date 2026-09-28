---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Bottom sheet from the Figma library, following its dev rules: a modal panel that rises from the bottom of a phone screen for a short secondary choice. Compact hugs its content; Tall is fixed at 600px, or 85% of a smaller screen, and its content scrolls, with a hairline under the header once it moves. Built on the native dialog, so focus stays inside, Escape and a backdrop tap ask to close, and focus returns to the trigger. `@sanketux/react` exports `BottomSheet`, which adds drag to dismiss by the grabber or header, lifts the sheet above the on-screen keyboard, and tells `onClose` why it is closing. `@sanketux/web` adds the `cai-bottom-sheet` classes; HTML pages open it with `showModal()`.
