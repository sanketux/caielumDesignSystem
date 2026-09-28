---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Carousel dots from the Figma library: which slide of a gallery is showing, as a row of 6 dots with 6 gaps at radius full, in dot.inactive, the active one stretched to 18 and in dot.active. As the Figma spec asks, the active dot changes shape as well as colour, the dots are an indicator rather than a control (pair them with arrow buttons), and six is the ceiling. The active dot stretches as the last one shrinks back, and they change at once with reduced motion. `@sanketux/react` exports `CarouselDots` (active, count, label), one image named "Slide 2 of 6". `@sanketux/web` adds the `cai-carousel-dots` classes; HTML pages need script only to change slide without a page load.
