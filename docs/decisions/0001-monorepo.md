# 0001: One repository with three packages, docs and examples

**Status:** Accepted, 26 September 2026

## Context

The system must serve React applications and a server-rendered PHP application that uses HTML, CSS and JavaScript. Both need the same tokens and visual foundations. The documentation must show the real components, and each implementation needs runnable examples. One person maintains it.

## Decision

A single pnpm workspace:

- `packages/tokens` — the reviewed token source and its generated outputs.
- `packages/web` — the stylesheet (and, later, small browser scripts) for HTML and PHP pages.
- `packages/react` — React components that use the `packages/web` stylesheet.
- `apps/docs` — the documentation site.
- `examples/*` — small consumer apps for each implementation.

The three packages release together with one version number (a Changesets fixed group).

## Consequences

- A change to a component updates its tokens, styles, React code, tests, docs and examples in one pull request.
- Consumers never have to match versions across packages.
- A fix in one package bumps all three, even when the other two did not change. That is acceptable while the system is small; revisit if the packages start moving at different speeds.
- The npm scope `@caielum` is provisional until its availability is confirmed.
