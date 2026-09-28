---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Stepper and Stepper row from the Figma library: a small count changed with minus and plus buttons, 32 drawn at radius md inside a 40 target (44 on touch), around a value at least 26 wide so the buttons never move. At min and At max grey only the button that cannot go further and keep it focusable (aria-disabled); Disabled turns both off. Hover darkens the border, as the spec leaves to code, and a new value slides in from the side it came from. The row adds a bordered radius-lg card with a label that names the group and a sublabel that describes it. `@sanketux/react` exports `Stepper` (value or defaultValue, onValueChange, min, max, disabled, decrementLabel, incrementLabel, name) and `StepperRow` (label, sublabel, and the Stepper props). `@sanketux/web` adds the `cai-stepper` and `cai-stepper-row` classes; HTML pages add a few lines of script.
