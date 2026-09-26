# 0003: Storybook first for the documentation site

**Status:** Accepted for now; the final architecture is open.

## Context

The site must explain every in-scope component (use cases, behaviour, do's and don'ts, implementation), include a playground that renders the real components, and show code for React and HTML. Three options were discussed: a branded Storybook, a custom site, or a custom site that embeds Storybook stories.

## Decision

Build the component library and Storybook first, as the discussion recommended. The site is a branded Storybook (light theme, navy text, soft corners) with MDX pages:

- Getting started, Foundations, Components, and Guides (accessibility, governance, releases).
- Foundation pages read the generated token JSON, so they cannot drift from the tokens.
- Component playgrounds use Storybook controls on the real React components. HTML examples render the real stylesheet.
- The accessibility addon shows axe results for every example.

Whether to move to a custom or hybrid site is decided after the page direction is chosen. Stories written now can be embedded in a custom site later, so the work is not lost.

## Consequences

- Storybook renders the React components from source so its prop tables show types and descriptions. The package build compiles the same source, and the React example app uses the built package.
- Hosting is not chosen. CI builds the site and keeps it as an artifact.
