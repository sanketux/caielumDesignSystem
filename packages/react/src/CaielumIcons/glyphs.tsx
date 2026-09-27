// The fixed glyphs components draw themselves, such as a picked option's check or the date
// picker's month arrows. They are Phosphor icons, regular weight, as in the Figma library, where
// they sit inside CaielumIcons. Always render them through CaielumIcons, which sets their size.
// They are copied here because @caielum/react does not depend on @phosphor-icons/react; apps
// install that themselves for the icons they pass in. Phosphor is MIT licensed.

/** Phosphor `check`, regular. Marks the chosen option in a listbox. */
export const Check = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
  </svg>
);

/** Phosphor `caret-left`, regular. The date picker's previous-month button. */
export const CaretLeft = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z" />
  </svg>
);

/** Phosphor `caret-right`, regular. The date picker's next-month button. */
export const CaretRight = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z" />
  </svg>
);

/** Phosphor `caret-down`, regular. A closed select's caret. */
export const CaretDown = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z" />
  </svg>
);

/** Phosphor `caret-up`, regular. An open select's caret. */
export const CaretUp = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z" />
  </svg>
);

/** Phosphor `x`, regular. The bottom sheet's close button. */
export const X = () => (
  <svg viewBox="0 0 256 256" fill="currentColor">
    <path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z" />
  </svg>
);
