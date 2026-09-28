---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Chip from the Figma library: a token people tap to turn on and off, such as a filter. Unselected chips are outlined and selected ones filled, each with default, hover and disabled; a disabled chip that is selected keeps a darker fill so the selection stays readable. As the spec asks, it is the shape of Button xs (32 tall, radius md) with the same weight in both states, so a row never reflows. It is a toggle button (`aria-pressed`), 44 to tap on touch screens, with a gentle colour fade and press dip that stop with reduced motion. `@sanketux/react` exports `Chip` (selected/defaultSelected/onSelectedChange, icon, children, and every button prop; the ref points to the button). `@sanketux/web` adds the `cai-chip` classes; on HTML pages a line of script flips aria-pressed.
