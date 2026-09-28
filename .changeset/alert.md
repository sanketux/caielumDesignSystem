---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Alert from the Figma library: a message on a tinted card, inline or as a toast, in four intents (info, positive, notice, negative), each with its own tint, border, colour and glyph, so the intent never rests on colour alone. The title and icon are optional; the icon is named for screen readers (Information, Success, Warning, Error). A toast adds the close button and floats on elevation 2, at most 420 wide. `@sanketux/react` exports `Alert` (intent, title, children, showIcon, iconLabel, onDismiss, dismissLabel, toast; the ref points to the card). `@sanketux/web` adds the `cai-alert` classes and CaielumIcons gains the info, check-circle, warning and warning-circle glyphs.
