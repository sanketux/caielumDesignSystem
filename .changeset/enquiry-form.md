---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Enquiry form from the Figma library, the first pattern: the card someone fills in to ask about a package, built only from Input field, Select, Checkbox, Textarea, Alert and Button. As the Figma spec asks, it has a head, a context strip, an Alert, the fields, a full-width Button and the callback promise, in Default, Error, Submitting and Success states. It checks for a name, a 10-digit mobile number and a well-formed email, focuses the first field to fix, disables the fields while sending, and focuses the heading once sent. The WhatsApp choice is a Checkbox, because it only counts once the form is sent. In code it fills its column, with two fields a row once it is 520 wide. `@sanketux/react` exports `EnquiryForm` (onSubmit, context, months, defaultValues, success, failureMessage and the words), `validateEnquiry` and `enquiryMonths`. `@sanketux/web` adds the `cai-enquiry-form` classes; HTML pages add a short script to check the fields.
