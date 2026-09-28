---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Tooltip from the Figma library: a dark bubble at radius md with an arrow facing its trigger, in four placements (top, bottom, left, right), for a few words that clarify a control. It shows on hover after 400ms and at once on keyboard focus, never on touch, stays while the pointer moves onto it, and Escape hides it. The trigger is described by it (aria-describedby). `@sanketux/react` exports `Tooltip` (label, placement, children: the trigger; the ref points to the anchor). `@sanketux/web` adds the `cai-tooltip-anchor` and `cai-tooltip` classes; hover and focus are CSS, and HTML pages add a few lines of script for Escape.
