---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Empty state from the Figma library: what a page or list shows when it has nothing to show. A centred stack of an illustration in Figma's 280 × 180 slot, a title in surface.text.brand, a message in surface.text.tertiary and an optional action button. It follows Figma's breakpoints: mobile by default, tablet from 744 and desktop from 1024, where the title steps from body md to heading md to heading lg, the message from body sm to body md, and on a phone the button is sm and spans the width. It fades up as it appears, at once with reduced motion. `@sanketux/react` exports `EmptyState` (title, message, illustration, action, headingLevel), a region named by its title. `@sanketux/web` adds the `cai-empty-state` classes.
