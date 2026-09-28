---
'@sanketux/tokens': minor
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Link from the Figma library: an inline text link that takes the size of the text around it, with the link colour and an underline in every state but disabled, as the spec decides. Hover, visited and a keyboard focus ring come from the browser; disabled is an anchor with no href and aria-disabled. An optional trailing icon marks another site. The colour fades on hover, at once with reduced motion. `@sanketux/tokens` adds `link.visited` (primary 1000), the new Figma variable. `@sanketux/react` exports `Link` (href, icon, disabled, children, and every anchor prop; the ref points to the anchor). `@sanketux/web` adds the `cai-link` classes; no script.
