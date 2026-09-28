---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Accordion from the Figma library: a bordered card whose title opens and closes the content under it, collapsed or expanded. As the Figma spec asks, the title is a button with aria-expanded inside a heading, and the collapse animates its height; the caret turns over. With reduced motion both change at once. It binds straight to surface tokens, as Figma does. `@sanketux/react` exports `Accordion` (title, children, open/defaultOpen/onOpenChange, headingLevel; the ref points to the card). `@sanketux/web` adds the `cai-accordion` classes; on HTML pages a few lines of script flip aria-expanded.
