---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Breadcrumb from the Figma library: where a page sits in the site, as a navigation region with an ordered list of links ending with the current page (semibold, aria-current="page"). Levels are body sm in the link colour with no underline, as in Figma, and darken on hover; the sm caret between them is drawn by the stylesheet, so it is not read, and turns in right-to-left pages. A trail longer than `maxItems` keeps its first level and the page, with an ellipsis button that shows the levels it hides; the back link variant is a single link to the level above, for narrow screens. `@sanketux/react` exports `Breadcrumb` (items, label, maxItems, variant). `@sanketux/web` adds the `cai-breadcrumb` classes; HTML pages need a few lines of script only for the ellipsis.
