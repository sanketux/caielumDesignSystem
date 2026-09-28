# Caielum Design System

Shared foundations and core components for Caielum's products: design tokens, a stylesheet for HTML and PHP pages, React components, and a documentation site with live examples.

The system is being built ahead of product development and has not been adopted by a product yet. The holiday packages product is the intended first adopter.

## Status

| Part                  | React        | HTML and CSS | Notes                                                               |
| --------------------- | ------------ | ------------ | ------------------------------------------------------------------- |
| Tokens and typography | —            | Experimental | 694 tokens from the reviewed token source.                          |
| Button, IconButton    | Experimental | Experimental | First pilot component.                                              |
| Other core components | Draft        | Draft        | Next: Input, Select and Listbox, Dialog, Bottom sheet, Date picker. |

The packages are proprietary and publish privately to GitHub Packages as `@sanketux/*` ([ADR 0007](docs/decisions/0007-private-github-packages.md)); nothing is released yet. The documentation site deploys to Vercel from `main`, and every pull request gets a preview. See [docs/open-decisions.md](docs/open-decisions.md) for what is still to be settled.

## What is in this repository

```
packages/
  tokens/   Design tokens: source JSON, and generated CSS variables, typography classes, JS and JSON
  web/      The stylesheet for HTML and PHP pages; React uses the same CSS
  react/    React components
apps/
  site/     Documentation site (Astro): guidance, foundations and component pages
  docs/     Workshop (Storybook): builds and tests components, published at /workshop/
examples/
  react/    Minimal React app using the built package
  html/     Build-free HTML page and PHP page using the built stylesheet
docs/
  audit/      Design file audit and findings
  decisions/  Architecture decision records
```

The three packages share one version number and release together.

## Getting started

You need Node.js 22.12 or later and pnpm 10.

```bash
corepack enable
pnpm install
pnpm build      # tokens, then the stylesheet, then React components
pnpm site       # documentation site at http://localhost:4321
pnpm docs       # workshop (Storybook) at http://localhost:6006
```

Other commands:

| Command          | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `pnpm test`      | Runs every package's tests (build first).                  |
| `pnpm lint`      | ESLint, including React hooks and JSX accessibility rules. |
| `pnpm typecheck` | TypeScript across packages, docs and examples.             |
| `pnpm check`     | Everything CI runs: format, lint, build, typecheck, test.  |
| `pnpm changeset` | Records a release note for your change.                    |

## Using the packages

React:

```tsx
import '@sanketux/react/styles.css';
import { Button } from '@sanketux/react';

<Button onClick={pay}>Pay now</Button>;
```

HTML or PHP, with no build step:

```html
<link rel="stylesheet" href="/assets/caielum.min.css" />

<button class="cai-button cai-button--primary cai-button--md" type="button">
  <span class="cai-button__label">Pay now</span>
</button>
```

Full instructions are in the documentation site under _Getting started → Installation_.

## How tokens work

Token source files live in [packages/tokens/src](packages/tokens/src) as [W3C design tokens](https://www.designtokens.org/) JSON, in the same layers as the design file: Brand (raw values) ← Alias (roles) ← Mapped (surfaces and components), plus Responsive, text styles, effects and layout. [Style Dictionary](https://styledictionary.com/) generates every output from them.

Change the source, never `dist/`. Tests enforce the layering rules, so a Mapped token that skips Alias fails the build.

## Contributing and governance

Sanket owns and maintains the project. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and [GOVERNANCE.md](GOVERNANCE.md) for scope, lifecycle and support.

## Licence

Public reuse has been approved in principle, but the licence has not been chosen yet. Until a licence is added, the packages are marked `UNLICENSED` and no reuse rights are granted.

## AI agents

`@sanketux/react` ships [`AGENTS.md`](packages/react/AGENTS.md), instructions that keep AI coding agents to this design system's components, tokens and classes. The site serves it at `/AGENTS.md`, and a test keeps it in step with the package's exports, tokens and classes.
