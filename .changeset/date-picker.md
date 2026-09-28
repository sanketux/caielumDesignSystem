---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add DatePicker, the date range picker from the Figma library, in one month or two. `@sanketux/react` exports `DatePicker` (range picking, controlled or not; `minDate` and `maxDate` for the earliest and latest dates; the full grid keyboard model) and the date helpers `addDays`, `todayDate`, `formatShort` and `formatRange`. Two months sit side by side with arrows from 744px; below it they form a list that scrolls, with no arrows, starting at `minDate`'s month and holding `stackedMonths` months. `layout` fixes either. Every month shows six week rows, so the picker keeps its height as months change. Dates are 'YYYY-MM-DD' strings. `@sanketux/web` adds the `cai-date-picker` classes, using the existing `calendar` tokens. A script for plain HTML pages is not included yet.
