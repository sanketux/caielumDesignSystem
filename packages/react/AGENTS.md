# AGENTS.md — Caielum Design System

Instructions for AI coding agents (Claude, ChatGPT/Codex, Grok and others) that build user interfaces for Caielum products. Read this whole file before writing UI code. It is the complete list of what exists: if a component, prop, value, class or token is not in this file, it does not exist. Do not invent one.

- Packages: `@sanketux/react`, `@sanketux/web`, `@sanketux/tokens` (private, on GitHub Packages)
- Documentation: https://caielum-design-system.vercel.app
- Version: 0.x. The API may change between minor versions; this file ships with the package, so the copy in `node_modules/@sanketux/react/AGENTS.md` always matches the installed version.

---

## 1. Hard rules

These are not preferences. Follow every one.

1. **Use only this design system for UI.** In React, use components from `@sanketux/react`. In HTML or PHP, use the `cai-` classes from `@sanketux/web`.
2. **Never add another UI library or style system.** Do not install or import MUI, Chakra, Ant Design, shadcn/ui, Radix Themes, Headless UI, Mantine, Bootstrap, DaisyUI, Tailwind component kits, or any other. Write page layout in plain CSS with tokens. If the app already uses Tailwind, use it for layout only (flex, grid, width); never for colour, type, radius or shadow, and never on a component.
3. **Never build a lookalike.** If a component exists here (a button, a field, a dialog), use it. Do not write your own `<button>` with custom CSS, your own modal, or your own dropdown.
4. **Never invent.** No made-up components, props, prop values, variants, class names, CSS variables or icons. The allowed values are listed below; anything else is wrong.
5. **Colours come from tokens only.** Use mapped tokens (`--cai-surface-*`, `--cai-border-color-*`). Never write hex, rgb or named colours. Never use the raw ramps (`--cai-color-*`) in product code.
6. **Spacing, radius, borders, shadows and type come from tokens too.** Use `--cai-spacing-*`, `--cai-radius-*`, `--cai-stroke-width-*`, `--cai-elevation-*` and the `.cai-text-*` classes. No raw pixel values for these.
7. **Do not restyle components.** Never override a `.cai-*` rule, never target a component's inner `__` elements, and never pass `style` to change a component's colours, sizes or radius. `className` and `style` on a component are for placing it in a layout only (margin, grid area, width in a column).
8. **Icons are Phosphor, regular weight, and nothing else.** In React, use `@phosphor-icons/react`, always through a component's icon prop or `CaielumIcons`. In HTML, paste the Phosphor icon's SVG (regular weight) inside a `cai-icon` span. No other icon sets, no emoji as icons, no drawn-by-hand SVGs.
9. **When something is missing, stop.** If no component or token fits, say so to the person, propose a composition of existing components, and do not create a new visual style. Never edit files inside `node_modules/@sanketux/*`.

---

## 2. Setup

### Access (private packages)

The packages live on GitHub Packages. Each project needs an `.npmrc` next to its `package.json`:

```ini
@sanketux:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

`GITHUB_PACKAGES_TOKEN` is a GitHub token with the `read:packages` scope, set in the shell, CI and hosting (such as Vercel). Never write a real token into any file.

### React

```bash
npm install @sanketux/react
```

```tsx
// Once, at the app's root (for example app/layout.tsx or src/main.tsx):
import '@sanketux/react/styles.css';

// Anywhere:
import { Button } from '@sanketux/react';
```

- Peer dependencies: `react` and `react-dom` 18.2 or 19.
- Components are marked `'use client'`, so server components (such as in the Next.js App Router) can render them directly. Handlers such as `onClick` still need a client component.
- Icons: `npm install @phosphor-icons/react`, then `import { MapPin } from '@phosphor-icons/react'`.

### HTML and PHP

Copy `caielum.min.css` from `@sanketux/web/dist/` into the site's assets and link it once per page:

```html
<link rel="stylesheet" href="/assets/caielum.min.css" />
```

Optional: `base.css` (from the same folder), loaded after it, sets the page's body font, text colour and background.

### Fonts (required, not shipped)

The system uses **Aspekta** (body, headings, labels) and **Ubuntu Bold** (display text). The stylesheet names them but does not load them. The app must load both fonts itself (for example with `@font-face`). Do not substitute other fonts.

---

## 3. Components

Every component below is exported from `@sanketux/react`. Props marked `*` are required. Values in `a | b` lists are the only allowed values. Each component also accepts the normal HTML attributes of its root element unless noted.

Documentation for each: `https://caielum-design-system.vercel.app/components/<slug>/` (or `/patterns/<slug>/` for patterns).

### Actions

**Button** (slug `button`): something people do. Label starts with a verb.

- `children`* label · `intent`: `primary` (default) | `secondary` | `tertiary` | `destructive` · `size`: `xs` (32) | `sm` (40) | `md` (48, default) | `lg` (56) · `iconLeft`, `iconRight`: Phosphor glyph · `loading` · all `<button>` attributes (`type`, `onClick`, `disabled`).
- One `primary` per view. `xs` and `sm` are below the 44px touch target: desktop only.
- Navigation to another page is a **Link**, not a Button.

**IconButton** (slug `button`): a square button with only an icon.

- `icon`* Phosphor glyph · `aria-label`* the action's name · `intent`, `size`, `loading` as Button.

**Link** (slug `link`): goes somewhere, inside or beside text.

- `children`* · `href` · `icon` (after the label, such as `<ArrowSquareOut />` for another site) · `disabled` · all `<a>` attributes.

### Text fields

**InputField** (slug `input-field`): short free text (name, email, phone, booking reference).

- `label`* · `hideLabel` · `helperText` · `error` (message; puts the field in error) · `showMessage` (default true: keeps the message line so the form does not jump) · `prefix` (such as `+91`) · `leadingIcon`, `trailingIcon` (decorative glyphs) · all `<input>` attributes (`type`, `value`, `onChange`, `required`, `disabled`, `readOnly`, `placeholder`, `name`, `autoComplete`). The ref points to the input.

**Textarea** (slug `textarea`): longer text over several lines, such as special requests.

- `label`* · `hideLabel` · `helperText` · `error` · `showMessage` · all `<textarea>` attributes.

**OtpInput** (slug `otp-input`, a pattern): a numeric one-time code sent by SMS or email.

- `length` (default 6) · `value`, `defaultValue`, `onChange(value)` · `onComplete(code)` · `prompt` (such as "Enter the code sent to +91 98220 00000.") or `label` · `onChangeNumber`, `changeLabel` · `status`: `default` | `verifying` | `error` | `success` · `message` · `showMessage` · `countdown` (your page runs the timer) · `onResend`, `resendLabel`.

### Choosing

**Checkbox** (slug `checkbox`): any number of choices, or one yes/no that waits for a submit (such as agreeing to terms).

- `label`* · `hideLabel` · all `<input type="checkbox">` attributes (`checked`, `defaultChecked`, `onChange`, `name`, `value`, `disabled`).

**Radio** (slug `radio`): exactly one choice from up to about five, all shown.

- `label`* · `hideLabel` · all `<input type="radio">` attributes. Group radios with the same `name`, inside a `<fieldset>` with a `<legend>`.

**Switch** (slug `switch`): an on/off setting that takes effect immediately, with no submit. Anything that waits for a submit is a Checkbox.

- `label`* · `hideLabel` · all `<input type="checkbox">` attributes.

**SegmentedControl** (slug `segmented-control`): one choice of two to four, compared side by side (such as a hotel tier with its price).

- `label`* (group name) · `options`*: `{ value, label, sublabel?, disabled? }[]` (2 to 4) · `value`, `defaultValue`, `onChange(value)` · `name` · `disabled` · `required`.

**Chip** (slug `chip`): filters people turn on and off; each applies at once.

- `children`* · `selected`, `defaultSelected`, `onSelectedChange(selected)` · `icon`. It is a toggle button.

**Select** (slug `select`): one choice from a fixed list too long to show (such as a month). People pick; they do not type.

- `label`* · `options`*: `ListboxOption[]` · `value`, `defaultValue`, `onChange(value)` · `placeholder` (default "Select") · `labelPosition`: `above` (default) | `inset` · `hideLabel` · `helperText` · `error` · `showMessage` · `required` · `disabled` · `name` · `id` · `emptyMessage`. Opens a list under the field from 744px, and a bottom sheet on phones.

**Combobox** (slug `combobox`, a pattern): people type to find a choice in a long or known-by-name list (destinations, cities, hotels).

- `label`* · `options`*: `ListboxOption[]` · one choice: `value: string | null`, `onChange(value | null)` · several: `multiple`, `value: string[]`, `onChange(values)` (shown as Chips) · `allowCustomValue` (one choice only; otherwise only an option can be chosen) · `filter` (function, or `false` when filtering on a server) · `onInputChange(text)`, `loading`, `loadingMessage` · `placeholder` · `helperText` · `error` · `required` · `disabled` · `name` · `leadingIcon` · `emptyMessage`, `emptyHint` · `searchLabel`, `clearLabel`, `doneLabel`. On phones it opens a bottom sheet with its own search field.

**Listbox** and **Option** (slug `listbox`): a panel of options shown on the page (Select and Combobox already include one; do not add a Listbox under them).

- Listbox: `options`* · `mode`: `single` (default, check) | `single-radio` | `multi` (checkboxes) · `value`, `defaultValue`, `onChange` · `label` or `aria-labelledby` · `emptyMessage`, `emptyHint`.
- `ListboxOption` is `{ value: string, label: string, meta?, icon?, disabled? }`. `meta` is short text after the label, such as "8 packages".

**Stepper** and **StepperRow** (slug `stepper`): a small count changed by one (travellers, rooms).

- `value`, `defaultValue`, `onValueChange(n)` · `min` (default 0) · `max` · `disabled` · `decrementLabel`, `incrementLabel` · `name`. StepperRow adds `label`* (such as "Adults") and `sublabel` (such as "12 years and above").
- For a long range (such as 1 to 30 nights), use Select.

**DatePicker** (slug `date-picker`): pick a date range on a calendar.

- `value`, `defaultValue`, `onChange(range)` where a range is `{ start: 'YYYY-MM-DD' | null, end: 'YYYY-MM-DD' | null }` · `months`: `1` (default) | `2` · `layout` (two months): `auto` (default) | `side-by-side` | `stacked` · `minDate`, `maxDate`, `defaultMonth`, `today` · `label` · `placeholder` · `note` · `weekStartsOn`: `0` (default, Sunday) | `1`.
- Date helpers, also exported: `todayDate()`, `addDays(date, days)`, `formatShort(date, withYear?)` ("25 Sep"), `formatRange(range)` ("25 Sep – 2 Oct").

### Feedback and status

**Alert** (slug `alert`): a message about the page or a step. Inline by default; `toast` floats it.

- `intent`: `info` (default) | `positive` | `notice` | `negative` · `title` · `children` (message) · `showIcon` (default true) · `iconLabel` · `onDismiss` (shows the close button) · `dismissLabel` · `toast`.
- When it appears after the page has loaded, pass `role="status"`, or `role="alert"` for an error that needs attention now.

**Badge** (slug `badge`): a fact nobody presses, in one to three words (a status, an offer).

- `children`* · `intent`: `neutral` (default) | `info` | `positive` | `notice` | `promotional` · `icon`.

**Progress** (slug `progress`): how far someone is through a flow of known steps.

- `label`* · `value`* (steps done) · `steps` (default 8) · `valueText` (default "Step 3 of 8").

**Tooltip** (slug `tooltip`): a few words that clarify a control, for mouse and keyboard users. Never anything essential (touch screens do not show it).

- `label`* · `placement`: `top` (default) | `bottom` | `left` | `right` · `children`*: exactly one focusable element, such as an IconButton.

**EmptyState** (slug `empty-state`, a pattern): a list or page with nothing in it.

- `title`* (what happened) · `message` (what to do) · `illustration` (image URL or element; decorative) · `action` (usually a primary Button) · `headingLevel`: 2 (default) to 6.

### Overlays

**Dialog** (slug `dialog`): a decision or short task that must be dealt with before going on, on screens 744px and wider.

- `open`* · `onClose(reason)`* (set `open` to false in it) · `title`* · `subtitle` · `size`: `sm` (460, default) | `md` (640) | `lg` (820) · `children` · `footer` (Buttons) · `showClose` (default false) · `closeLabel` · `initialFocus` · `alert` (for an interrupting confirmation).

**BottomSheet** (slug `bottom-sheet`): the same kind of content on a phone (below 744px): sort, filters, a short list, traveller counts.

- `open`* · `onClose(reason)`* · `title`* · `subtitle` · `size`: `compact` (default, hugs content) | `tall` (600, scrolls) · `children` (no padding: wrap non-list content in `--cai-spacing-16`) · `footer` · `hideHeader` · `showClose` · `showGrabber` (default true) · `closeLabel` · `initialFocus`.
- Use Dialog from 744px and BottomSheet below it for the same task.

**Scrim** (slug `scrim`): only for a modal surface that cannot be a Dialog or BottomSheet (they draw their own).

- `open` · `onDismiss`.

### Structure and navigation

**AppHeader** (slug `app-header`, a pattern): the bar at the top of a mobile app screen.

- `title` or `logo` · `titleAs`: `h1` (default) | `h2` | `div` · `onBack`, `backLabel` · `action`: `{ label, onClick }` (one text action) · `icons`: one or two `{ icon, label, onClick }` · `elevated` · `sticky`.

**Breadcrumb** (slug `breadcrumb`): the trail to a page deep in the site.

- `items`*: `{ label, href? }[]` (last is the current page) · `label` · `maxItems` · `variant`: `trail` (default) | `back` (only the level above, for narrow screens).

**Accordion** (slug `accordion`): answers most people will not need, such as an FAQ. Never hide what most people need.

- `title`* · `children`* · `open`, `defaultOpen`, `onOpenChange` · `headingLevel`: 2 to 6 (default 3).

**Divider** (slug `divider`): a line where space alone would be unclear.

- `orientation`: `horizontal` (default) | `vertical` · `variant`: `solid` (default) | `dashed` · `label` (such as "or").

**CarouselDots** (slug `carousel-dots`): which photo of a gallery is showing, up to six; pair with arrow IconButtons. Always on a dark part of the image.

- `active`* (from 1) · `count` (default 6) · `label`.

**Avatar** (slug `avatar`): a person, as a photo or initials. Never a thing.

- `name`* · `initials` · `src` · `size`: `sm` (32, default) | `md` (40) | `lg` (56) · `decorative` (when the name is written beside it). Helper: `initialsOf(name)`.

**CaielumIcons** (docs: `/foundations/icons/`): the wrapper for every standalone icon.

- `glyph`* (a Phosphor icon, regular) · `size`: `xs` (16, default) | `sm` (20) | `md` (24) | `lg` (32) · `label` (only when the icon carries meaning alone). Colour follows the text colour of the parent.

**EnquiryForm** (slug `enquiry-form`, a pattern): the card to ask for a call about a package. Its fields are fixed.

- `onSubmit(values)`* (return a promise: pending shows sending, reject shows `failureMessage`) · `context` (what is being enquired about) · `title`, `description` · `months` · `defaultValues` · `submitLabel`, `submittingLabel` · `footnote` · `success`: `{ title?, description?, alertTitle?, message?, action? }` · `failureMessage` · `headingLevel`. Helpers: `validateEnquiry(values)`, `enquiryMonths(count?, from?)`.

Also exported, for building inside lists: `CheckboxControl`, `RadioControl` (the drawn control only, with `checked`, `disabled`). Prefer Checkbox and Radio.

---

## 4. Which component to use

| You need                           | Use                                                        | Not                                   |
| ---------------------------------- | ---------------------------------------------------------- | ------------------------------------- |
| An action                          | Button (one primary per view)                              | Link, Chip, a styled div              |
| An icon-only action                | IconButton with `aria-label`                               | Button with an icon and no text       |
| To go to another page              | Link                                                       | Button                                |
| Short text                         | InputField                                                 | Textarea                              |
| Long text                          | Textarea                                                   | InputField                            |
| One of 2–4, compared               | SegmentedControl                                           | Radio, Select                         |
| One of up to ~5, with more words   | Radio group                                                | SegmentedControl                      |
| One of many, pick only             | Select                                                     | Radio, Combobox                       |
| One of many, typed to find         | Combobox                                                   | Select                                |
| Several of many                    | Combobox `multiple`, or Listbox `mode="multi"` on the page | Chips for long lists                  |
| Filters that apply at once         | Chip                                                       | Checkbox, Switch                      |
| A setting that applies at once     | Switch                                                     | Checkbox                              |
| Yes/no that waits for submit       | Checkbox                                                   | Switch                                |
| A small count                      | Stepper / StepperRow                                       | InputField type number, Select        |
| Dates                              | DatePicker                                                 | InputField type date                  |
| A one-time code                    | OtpInput                                                   | InputField                            |
| A message on the page              | Alert                                                      | Dialog                                |
| A short confirmation               | Alert `toast`                                              | Dialog                                |
| A decision before going on, ≥744px | Dialog                                                     | Alert                                 |
| The same task on a phone           | BottomSheet                                                | Dialog                                |
| A status or offer label            | Badge                                                      | Chip, Button                          |
| Steps through a flow               | Progress                                                   | CarouselDots                          |
| Photo position in a gallery (≤6)   | CarouselDots                                               | Progress                              |
| Nothing to show                    | EmptyState                                                 | Alert (an error is not an empty list) |
| Extra clarification on a control   | Tooltip                                                    | anything essential (use helper text)  |
| A person                           | Avatar                                                     | CaielumIcons                          |
| Top bar of a mobile screen         | AppHeader                                                  | a custom header                       |
| Ask for a callback about a package | EnquiryForm                                                | a custom form                         |

---

## 5. Tokens

All tokens are CSS custom properties, available once `styles.css` (React) or `caielum.css` (HTML) is loaded. They come in three layers: brand ramps ← alias roles ← mapped. **Use mapped tokens.** Use an alias token only when no mapped token fits. Never use `--cai-color-*` directly.

### Colour: text

| Token                          | Value   | Use                               |
| ------------------------------ | ------- | --------------------------------- |
| `--cai-surface-text-primary`   | #110f0e | Main text                         |
| `--cai-surface-text-secondary` | #5e5a56 | Supporting text                   |
| `--cai-surface-text-tertiary`  | #5e5a56 | Least prominent text              |
| `--cai-surface-text-brand`     | #133d63 | Brand headings                    |
| `--cai-surface-text-link`      | #133d63 | Links (use the Link component)    |
| `--cai-surface-text-disabled`  | #98928d | Disabled text                     |
| `--cai-surface-text-positive`  | #006c28 | Success text                      |
| `--cai-surface-text-notice`    | #765000 | Warning text                      |
| `--cai-surface-text-negative`  | #d4241d | Error text                        |
| `--cai-surface-text-inverse`   | #ffffff | Text on dark or brand backgrounds |

### Colour: backgrounds

| Token                              | Value     | Use                         |
| ---------------------------------- | --------- | --------------------------- |
| `--cai-surface-bg-page`            | #ffffff   | Page and cards              |
| `--cai-surface-bg-canvas`          | #f4f0ed   | App background behind cards |
| `--cai-surface-bg-secondary`       | #e8e3de   | Secondary areas             |
| `--cai-surface-bg-sunken`          | #f4f0ed   | Inset areas                 |
| `--cai-surface-bg-overlay`         | #ffffff   | Floating surfaces           |
| `--cai-surface-bg-inverse`         | #2a2725   | Dark areas                  |
| `--cai-surface-bg-brand`           | #133d63   | Brand (navy) areas          |
| `--cai-surface-bg-brand-subtle`    | #eff7ff   | Light brand tint            |
| `--cai-surface-bg-accent-subtle`   | #fff5de   | Light gold tint             |
| `--cai-surface-bg-disabled`        | #e8e3de   | Disabled fills              |
| `--cai-surface-bg-positive-subtle` | #e9fceb   | Success tint                |
| `--cai-surface-bg-notice-subtle`   | #fff4e5   | Warning tint                |
| `--cai-surface-bg-negative-subtle` | #fff3f1   | Error tint                  |
| `--cai-surface-bg-scrim`           | #110f0e99 | Behind modal surfaces       |

### Colour: borders and icons

- Borders: `--cai-border-color-subtlest` (#f4f0ed), `-subtle` (#e8e3de), `-default` (#d8d2cd), `-strong` (#7e7974), `-strongest` (#5e5a56), `-control` (#98928d, the edge of any control: meets 3:1), `-focus` (#133d63), `-brand` (#133d63), `-success`, `-warning`, `-error`, `-disabled`. All are `--cai-border-color-<name>`.
- Icons: `--cai-surface-icon-color-default`, `-subtle`, `-secondary`, `-inverse`, `-disabled`, `-brand`, `-primary-hover`, `-primary-pressed`, `-positive`, `-negative`, `-notice`. All are `--cai-surface-icon-color-<name>`.
- Component tokens (such as `--cai-button-primary-bg-hover`) exist for each component. They are used by the stylesheet; do not use them to rebuild a component.
- Gradients: `--cai-gradient-navy-blue`, `--cai-gradient-sky-blue`. They have no documented use yet: use one only when the design asks for it.

### Contrast rules

Text meets 4.5:1 against its background. Control boundaries meet 3:1 (use `--cai-border-color-control`). Never rely on colour alone: errors need a message, links need their underline, intents need their icons.

### Spacing, radius, strokes, elevation

- Spacing: `--cai-spacing-{2,4,6,8,10,12,16,20,24,28,32,36,40,44,48,64,80}` (pixels). Layout roles: `--cai-spacing-page-x` (16), `--cai-spacing-page-y` (24), `--cai-spacing-section` (24), `--cai-spacing-stack` (16), `--cai-spacing-card-gap` (12).
- Sizes: `--cai-scale-{0,1,2,3,4,6,8,10,12,16,20,24,28,32,36,40,44,48,52,56,60,64,72,80,88,96,104}` for fixed dimensions.
- Radius: `--cai-radius-none` (0), `-xs` (2), `-sm` (4), `-md` (8), `-lg` (12), `-xl` (16), `-2xl` (20), `-3xl` (24), `-4xl` (32), `-5xl` (40), `-full` (999).
- Strokes: `--cai-stroke-width-xs` (0.5), `-sm` (1), `-md` (1.5), `-lg` (2).
- Elevation (box-shadow): `--cai-elevation-1` resting cards · `--cai-elevation-2` floating panels (dropdowns, popovers) · `--cai-elevation-3` modals and dialogs. A second set, `--cai-elevation-e1` to `-e5`, also exists while the design team chooses one; prefer 1–3.

### Typography

Use the `.cai-text-*` classes for text. Never set font family, size, weight or line height by hand.

- Display (Ubuntu Bold): `.cai-text-display-3xl`, `-2xl`, `-xl`.
- Headings: `.cai-text-heading-{xl,lg,md,sm}-{semibold,bold}`.
- Body: `.cai-text-body-{lg,md,sm,xs}-{regular,semibold,bold}`.
- Labels: `.cai-text-label-{lg,md,sm}-{regular,semibold,bold}`.
- Overline: `.cai-text-overline-md`, `.cai-text-overline-sm`.

Use real heading elements (`h1`–`h6`) for structure and the class for looks: `<h2 class="cai-text-heading-lg-semibold">`.

### Breakpoints and grid

|         | Width         | Columns | Gutter | Margin |
| ------- | ------------- | ------- | ------ | ------ |
| Phone   | below 744px   | 4       | 12     | 16     |
| Tablet  | 744px and up  | 8       | 24     | 32     |
| Desktop | 1024px and up | 12      | 24     | 40     |

CSS variables cannot be used in media queries: write `@media (min-width: 744px)` and `@media (min-width: 1024px)`. The grid values are `--cai-grid-{mobile,tablet,desktop}-{columns,gutter,margin}`.

---

## 6. HTML and PHP pages

The same components exist as `cai-` classes. **Copy the markup from the component's documentation page** (each page has an HTML tab and a copy button); do not write component markup from memory. Some components need a few lines of script on HTML pages; the docs page gives it.

Root classes: `cai-button`, `cai-link`, `cai-input-field`, `cai-textarea`, `cai-otp`, `cai-checkbox`, `cai-radio`, `cai-switch`, `cai-segmented`, `cai-chip`, `cai-select`, `cai-combobox`, `cai-listbox`, `cai-stepper`, `cai-stepper-row`, `cai-date-picker`, `cai-alert`, `cai-badge`, `cai-progress`, `cai-tooltip`, `cai-empty-state`, `cai-dialog`, `cai-bottom-sheet`, `cai-scrim`, `cai-app-header`, `cai-breadcrumb`, `cai-accordion`, `cai-divider`, `cai-carousel-dots`, `cai-avatar`, `cai-icon`, `cai-enquiry-form`.

Modifier classes use `--` (`cai-button--secondary cai-button--sm`). Parts use `__` (`cai-button__label`). Both come only from the documented markup.

---

## 7. Accessibility requirements

- Every field has a visible `label` (use `hideLabel` only where the purpose is obvious; never remove the label).
- Every IconButton has an `aria-label`. Standalone meaningful icons get a `label`.
- Errors go in the field's `error` prop, saying how to fix it. Keep `showMessage` on for fields that can error.
- Use heading levels in order; set `headingLevel` / `titleAs` to fit the page.
- Touch targets: use Button sizes `md` or `lg` on touch screens.
- Do not remove focus outlines. The components draw their own.
- Motion respects `prefers-reduced-motion` already; do not add animations of your own to components.

---

## 8. Writing

- Sentence case everywhere ("Send enquiry", not "Send Enquiry").
- Buttons start with a verb and stay short: "Download the itinerary".
- Say what happened and what to do next ("No packages match these filters. Try fewer filters.").
- Indian mobile numbers: show `+91` as the InputField `prefix`, not in the value.

---

## 9. Examples

### Correct (React)

```tsx
import { Alert, Button, InputField, Select } from '@sanketux/react';
import { ArrowRight } from '@phosphor-icons/react';

export function TripDetails() {
  return (
    <form className="trip-details">
      <Alert intent="info" title="Prices include taxes">
        Final price is confirmed by your destination expert.
      </Alert>
      <InputField label="Name" name="name" autoComplete="name" required />
      <Select
        label="Travel month"
        placeholder="Select month"
        options={[
          { value: '2026-10', label: 'October 2026' },
          { value: '2026-11', label: 'November 2026' },
        ]}
      />
      <Button type="submit" iconRight={<ArrowRight />}>
        See packages
      </Button>
    </form>
  );
}
```

```css
/* Layout only, with tokens */
.trip-details {
  display: grid;
  gap: var(--cai-spacing-16);
  padding: var(--cai-spacing-24);
  background: var(--cai-surface-bg-page);
  border-radius: var(--cai-radius-xl);
  box-shadow: var(--cai-elevation-1);
}
```

### Wrong

```tsx
<button className="bg-blue-900 text-white rounded-lg px-4">Submit</button> // own button, Tailwind
<Button variant="outline">Save</Button>          // no such prop: use intent="secondary"
<Button intent="ghost">Save</Button>              // no such intent: use intent="tertiary"
<Button size="large">Save</Button>                // no such size: use size="lg"
<Badge color="green">Paid</Badge>                 // no color prop: use intent="positive"
<p style={{ color: '#133d63' }}>…</p>              // hex colour: use var(--cai-surface-text-brand)
import { Modal } from '@mui/material';             // other library: use Dialog / BottomSheet
import { FaHeart } from 'react-icons/fa';          // other icon set: use @phosphor-icons/react
```

---

## 10. Before you finish

- [ ] Every UI element is a `@sanketux/react` component or documented `cai-` markup.
- [ ] No other UI library, icon set or Tailwind utility classes were added.
- [ ] Every prop and value used appears in section 3.
- [ ] Every colour, space, radius, shadow and text style is a token or `.cai-text-*` class from section 5.
- [ ] `styles.css` (or `caielum.css`) is loaded once, and Aspekta and Ubuntu are loaded.
- [ ] Every field has a label; every IconButton has an `aria-label`.
- [ ] One primary Button per view.
- [ ] Nothing was changed inside `node_modules/@sanketux/*`.
