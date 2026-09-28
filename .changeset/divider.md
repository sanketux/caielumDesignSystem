---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Divider from the Figma library: a 1px rule (stroke-width.sm) in border-color.subtle, horizontal or vertical, solid or dashed (4 on, 4 off, drawn as a background so the dash matches Figma at any length), with an optional label between two rules in body xs, surface.text.tertiary, 12 from each. Without a label it is an `<hr>`, a separator to screen readers (role="none" for decoration); with one it is a `<div>`, so the label is read. `@sanketux/react` exports `Divider` (orientation, variant, label). `@sanketux/web` adds the `cai-divider` classes.
