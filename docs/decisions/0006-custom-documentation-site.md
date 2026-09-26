# 0006: A custom documentation site, with Storybook as the workshop

**Status:** Accepted, 26 September 2026. Settles the open part of [0003](0003-documentation-site.md).

## Context

The first documentation site was a branded Storybook. In review, it read as Storybook rather than Caielum: sharp, dense, and long to scroll, with each state shown in its own block. The owner chose a custom site, with a softer presentation (generous spacing, rounded surfaces, clear hierarchy), after approving a mock-up of the new component page.

## Decision

- The public site is `apps/site`, built with Astro. Pages are static; interactive parts, such as a component playground, are added as small islands where needed.
- It uses the real stylesheet (`@caielum/web`) for components and its own site styles, built on Caielum tokens, for the page chrome.
- It hosts Aspekta and Ubuntu for its own pages. The licences sit next to the font files in `apps/site/public/fonts`.
- Storybook (`apps/docs`) stays as the workshop for building and testing components. It is published with the site at `/workshop/`.
- Pages move from the workshop to the site one area at a time. Until a page has moved, the site's navigation links to its workshop version.
- This is a site-only change. Components and tokens are not changed to suit the site.

## Consequences

- One source per page: when a page moves to the site, it is removed from the workshop.
- The component page template (playground with React, HTML and JS code, all states at once, and tabs for usage, examples, API, accessibility and tokens) is built once and reused for every component.
- Vercel builds the packages, the workshop and the site, and serves the site.
