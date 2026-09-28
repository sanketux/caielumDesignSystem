---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add App header from the Figma library's Mobile App Header: the bar across the top of a screen in the mobile app, 56 tall, in three types (Title + Actions, Title + Icon, Logo + Icon). A back button, the title as the screen's heading (one line, then an ellipsis, so the actions stay on screen), one Tertiary sm Button and up to two trailing icons drawn 32 but tapping as 44 by 56. A logo screen is a root, so it never shows back. It sits on the page surface with a hairline divider, lifts on elevation e1 with --elevated (the shadow fades in, at once with reduced motion), can be --sticky, pads itself clear of a phone's notch, and mirrors the back arrow right to left. `@sanketux/react` exports `AppHeader` (title, titleAs, logo, onBack, backLabel, action, icons, elevated, sticky; the ref points to the header). CaielumIcons gains Phosphor arrow-left.
