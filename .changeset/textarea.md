---
'@caielum/web': minor
'@caielum/react': minor
---

Add Textarea, the multi-line text field from the Figma library. `@caielum/react` exports `Textarea` (label, helper text, error, required, and every native textarea prop; the ref points to the textarea). `@caielum/web` adds the `cai-textarea` classes. It reuses the input tokens, starts 120 high, grows with the text where the browser supports `field-sizing`, and resizes vertically only. Hover and focus come from the browser; error, disabled and read-only come from `aria-invalid`, `disabled` and `readonly` on the textarea.
