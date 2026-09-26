---
'@caielum/web': minor
'@caielum/react': minor
---

Add InputField, the single-line text field from the Figma library. `@caielum/react` exports `InputField` (label, helper text, error, required, prefix, leading and trailing icons, and every native input prop; the ref points to the input). `@caielum/web` adds the `cai-input-field` classes. Hover and focus come from the browser; error, disabled and read-only come from `aria-invalid`, `disabled` and `readonly` on the input.
