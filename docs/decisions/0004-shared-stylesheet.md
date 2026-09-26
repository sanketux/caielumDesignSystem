# 0004: One stylesheet for React and HTML

**Status:** Accepted, 26 September 2026

## Context

React and PHP pages must look and behave the same. Maintaining separate styling for each would double the work and let them drift.

## Decision

- All component styling lives in `packages/web` as plain CSS with `cai-` classes (`cai-button`, `cai-button--secondary`, `cai-button__label`).
- React components render those classes; they add behaviour, not styles. `@caielum/react` re-exports the stylesheet as `styles.css`.
- States use native selectors and ARIA attributes (`:hover`, `:active`, `:focus-visible`, `:disabled`, `[aria-busy]`), so server-rendered markup needs no script for visual states.
- Internal custom properties start with `--_` and are not public API. Public customisation goes through the `--cai-*` tokens.
- The stylesheet only styles elements with a `cai-` class. Page defaults are in a separate, optional `base.css`.

## Consequences

- HTML users can link one file with no build step.
- Anything interactive beyond native behaviour (dialogs, listboxes) needs a small script in `packages/web` for HTML users, and that script needs its own tests.
- Class names and markup are public API and follow semantic versioning.
