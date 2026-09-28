---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Segmented control from the Figma library: one choice of two to four, side by side on a track, each with an optional sublabel such as the price. The chosen segment is a raised white card; segments have hover, keyboard focus and disabled states. It is a group of native radios, so it works on HTML pages with no script, the arrow keys move the choice and forms submit it. It lays itself out by its own width: under 480px the segments go into the two-column grid Figma recommends for phones. `@sanketux/react` exports `SegmentedControl` (the ref points to the group). `@sanketux/web` adds the `cai-segmented` classes.
