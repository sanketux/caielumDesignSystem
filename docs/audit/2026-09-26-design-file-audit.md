# Design file audit: first pass

**Date:** 26 September 2026
**Scope:** variables, styles, the Index and Read me pages, and the Button component in full. Other components were inventoried, not audited.
**Status:** Findings are open until the owner confirms each proposed handling.

This is the first stage of the delivery plan (audit → contracts → pilot → coverage → verification and release → hosting). It records what the design file contains today, what was carried into the token source, and what needs a decision.

## Inventory

### Variables

| Collection | Variables | Modes                   | Role                                   |
| ---------- | --------- | ----------------------- | -------------------------------------- |
| Brand      | 201       | one                     | Raw values                             |
| Alias      | 174       | one                     | Named roles                            |
| Mapped     | 258       | one                     | Surface and component tokens           |
| Responsive | 5         | Mobile, Tablet, Desktop | Page rhythm that changes by breakpoint |

All 638 variables are in `packages/tokens/src`, plus one recovered variable (finding A1).

### Styles

| Kind          | Count | Notes                                                            |
| ------------- | ----- | ---------------------------------------------------------------- |
| Text styles   | 34    | Display (Ubuntu Bold), Heading, Body, Label, Overline (Aspekta). |
| Effect styles | 8     | Two elevation sets (finding A3).                                 |
| Paint styles  | 2     | Sky Blue and Navy Blue linear gradients.                         |
| Grid styles   | 3     | Mobile 4 columns, tablet 8, desktop 12.                          |

Text, effect, gradient and grid styles are not variables, so they were extracted separately into `typography.tokens.json`, `effects.tokens.json` and `layout.tokens.json`. Gradient angles were converted from the gradient handle positions.

### Components

The Index lists 35 components with 396 variants and 79 icon sets, ordered alphabetically after the foundations pages:

Accordion, Alert, Avatar, Badge, Bottom sheet, Button, Button / Marketing, CaielumIcons, Calendar day, Carousel dots, Checkbox, Chip, Date picker, Date picker / Dual month, Dialog, Divider, Empty state, Illustration / no bookings, Illustration / no packages, Input Field, Link, Listbox, OTP input, Option, Progress, Radio, Scrim, Segment, Segmented control, Select, Stepper, Stepper row, Switch, Textarea, Tooltip.

The file also has pages the Index does not list: **App Header**, **Breadcrumb** and **Form · Enquiry**, and a **Sticky action bar** component on the Button page.

## Findings

### Counts to reconcile before publishing inventory claims

| #   | Finding                                                                                                                                                              | Proposed handling                                        |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| C1  | The Index says 35 components and 396 variants. The Read me, measured on 9 September, says 33 components and 386 variants.                                            | Recount once scope is settled; publish one figure.       |
| C2  | The Index lists Button with 160 variants. The component set has 192, and its spec panel also says 192 (4 intents × 4 sizes × 6 states × 2 content modes).            | Update the Index.                                        |
| C3  | The Read me says the file has 201 Mapped tokens resolving to 47 distinct values. The Mapped collection now has 258.                                                  | Update the Read me.                                      |
| C4  | The Read me's spacing ladder (2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 40, 48, 64, 96) differs from the Alias spacing tokens, which add 36, 44 and 80 and have no 96. | Align the Read me with the tokens, or remove the extras. |

### Token data

| #   | Finding                                                                                                                                                                             | Handling in code                                                              | Decision needed                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| A1  | Alias `color/secondary/sky/200` points at a Brand variable named `color/navy/200 2` (#bce1f9), which is not listed in the Brand collection. The sky ramp has no 200 step otherwise. | Published as `color.sky.200`; Alias points at it.                             | Rename the variable in Figma to `color/sky/200`.                         |
| A2  | Two scrim values. Alias `color/scrim` → Brand `greyscale/scrim` is 55% warm black. Mapped `surface/bg/scrim` binds `neutral/1000` at 60% opacity.                                   | Both kept, at their current values.                                           | Choose one opacity.                                                      |
| A3  | Two elevation sets: `elevation/e1`–`e5` (warm neutral, no descriptions) and `elevation/1`–`3` (navy-tinted, documented for cards, floating panels and modals).                      | Both published. Docs recommend the documented set.                            | Choose one set and retire the other.                                     |
| A4  | Raw colours outside Brand: the navy-tinted shadows use #0a1c30, and the Navy Blue gradient's middle stop is #184772.                                                                | Kept as raw values.                                                           | Add Brand tokens or change to existing ones.                             |
| A5  | Two Mapped tokens reach Brand directly although the Read me allows that only for type metrics: `surface/text/positive` → `green/800` and `surface/text/notice` → `amber/800`.       | Listed as known exceptions in the token tests, so no new ones can appear.     | Point them at `color/status/positive/800` and `color/status/notice/800`. |
| A6  | `font/weight/display` holds the style name "Bold", not a number. `font/weight/bold` is 800, which is ExtraBold in CSS terms.                                                        | Display weight published as 700. Bold kept at 800.                            | Confirm naming.                                                          |
| A7  | Overline/md has no family or weight bound (it is Aspekta 600). Neither Overline style sets upper case.                                                                              | Bound to `font.family.aspekta` and `font.weight.semibold`. No case transform. | Confirm whether overlines are upper case.                                |
| A8  | Responsive `spacing/page-x` is 16 / 24 / 32, but the grid margins are 16 / 32 / 40.                                                                                                 | Both published as they are.                                                   | Decide which one page margins follow.                                    |
| A9  | No breakpoints are defined. Design frames are 390, 744 and 1440 wide.                                                                                                               | Provisional: tablet from 744px, desktop from 1024px.                          | Part of the browser and device policy.                                   |

### Descriptions

| #   | Finding                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | `surface/text/tertiary` points at the same value as `surface/text/secondary` (`neutral/800`), but its description says 4.2:1 on white, which matches neither. |
| D2  | `dialog/close/icon` repeats the description of `dialog/close/bg-hover` ("Close control on hover.").                                                           |
| D3  | `chip/selected/border/default` and `/hover` say "unselected"; `chip/selected/border/disabled` repeats the unselected description.                             |

Descriptions are carried into the token source unchanged, so the documentation shows them as they are. Correct them in the design file and the token source together.

### Button

| #   | Finding                                                                                          | Handling in code                                                 |
| --- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| B1  | Secondary has no pressed border token; the Pressed variant uses `button/secondary/border/hover`. | Same in code.                                                    |
| B2  | Destructive Loading uses `border/pressed`; every other intent's Loading uses its default border. | Code uses the default border, like the others. Confirm.          |
| B3  | The Tertiary Disabled variant has a grey fill (`button/disabled/bg`).                            | Same in code.                                                    |
| B4  | Loading is drawn with the spinner in the leading icon slot and the label kept.                   | Same in code. The button stays focusable and ignores activation. |
| B5  | xs and sm are below the 44px touch target.                                                       | On touch screens, the tap area is padded to 44px.                |

### Product rules mixed into the core

| #   | Finding                                                                                                                                                  | Proposed handling                                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | The date picker carries the holiday product's 15-day booking rule, and calendar token descriptions mention "the booking window".                         | The core date picker accepts selectable-date restrictions as an option; each product supplies its own. Settle in the date picker contract.                      |
| P2  | Progress is described as an "eight-segment bar for the trip builder".                                                                                    | Make the segment count an option.                                                                                                                               |
| P3  | Form · Enquiry and the Sticky action bar are in the file, but being there does not put them in the core. App Header and Breadcrumb are not on the Index. | Keep Form · Enquiry and the Sticky action bar out of the core documentation unless the owner decides otherwise. Confirm the scope of App Header and Breadcrumb. |
| P4  | Some token descriptions use product examples (the hotel substitution note, package counts). These help designers, but should not become rules.           | Keep as examples; phrase them as examples.                                                                                                                      |

### Assets

| #   | Finding                                                                                                                                                                                  | Decision needed                                                     |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| S1  | Aspekta is not available from npm. The stylesheet names the font but does not load it, and the documentation site shows the fallback.                                                    | How fonts are distributed, and whether redistribution is permitted. |
| S2  | The 79 icon sets use glyph names and weight variants (such as `circle-notch`, Weight=Regular) that suggest an existing open-source icon family. The icons are not packaged for code yet. | Confirm the source and licence, then decide how to package them.    |
| S3  | Two illustrations (no bookings, no packages) are in the file.                                                                                                                            | Confirm redistribution rights before publishing.                    |

## Not yet audited

Every component other than Button: their variant structure, token bindings, behaviour notes and accessibility. Each is audited when its contract is written, in the pilot order: Input, Select and Listbox, Dialog and Bottom sheet, Date picker, then the rest.
