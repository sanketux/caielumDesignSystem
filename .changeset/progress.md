---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Progress from the Figma library: how far someone is through a flow of steps, as a row of segments 4 tall with 6 gaps at radius full, completed ones in progress.fill and the rest in progress.track. As the Figma spec asks, in code it is one bar whose fill is a width percentage, steps done over steps; a mask cuts the segments, so the fill's edge always lands in a gap. Figma's eight segments are the default, and the count is a prop. The fill grows to a new step, and jumps with reduced motion. `@sanketux/react` exports `Progress` (label, value, steps, valueText), a named progressbar that says "Step 3 of 8". `@sanketux/web` adds the `cai-progress` classes and the `--cai-progress-steps` property; HTML pages need script only to change step without a page load.
