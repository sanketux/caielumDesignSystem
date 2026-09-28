---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add OTP input from the Figma library: a six-digit one-time code, one digit to a box, with the prompt and its Change link above, a message line and the resend countdown below, in the Default, Focus, Filled, Verifying, Error, Success and Disabled states and at three breakpoints (56, 52 and 44 boxes). As the spec asks, digits are never masked, it autofills from SMS (autocomplete="one-time-code"), a pasted code spreads across the boxes and Backspace moves back a box: it is one real input under the boxes, so all three are the browser's own and screen readers meet a single field. Digits rise into their boxes, borders fade between states and the caret blinks; with reduced motion none of it moves. `@sanketux/react` exports `OtpInput` (length, value/defaultValue/onChange, onComplete, prompt, label, onChangeNumber, status, message, showMessage, countdown, onResend; the ref points to the input). `@sanketux/web` adds the `cai-otp` classes; on HTML pages a few lines of script fill the boxes. CaielumIcons gains Phosphor circle-notch for the verifying spinner.
