---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Badge from the Figma library: a short informational label, 24 tall at radius md, in five intents (Neutral, Info, Positive and Notice tinted, Promotional filled), with an optional leading icon. As the spec says, it has no hover, selected or disabled state, and the label stops at 200 wide with an ellipsis so a bad string cannot break a card. `@sanketux/react` exports `Badge` (intent, icon, children; the ref points to the badge). `@sanketux/web` adds the `cai-badge` classes; no script.
