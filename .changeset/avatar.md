---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Avatar from the Figma library: a person, as two initials on the sky gradient or a photo, at sm 32, md 40 and lg 56, round with the e2 shadow. The name is the avatar's label (role="img"), and `decorative` hides it when the name is written beside it. A photo covers the initials, which show while it loads and when it fails. `@sanketux/react` exports `Avatar` (name, initials, src, size, decorative; the ref points to the avatar) and `initialsOf`. `@sanketux/web` adds the `cai-avatar` classes; HTML pages with photos add a few lines of script to remove a photo that fails.
