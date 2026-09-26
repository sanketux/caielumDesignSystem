# Contributing

Thanks for helping build the Caielum Design System. Read [GOVERNANCE.md](GOVERNANCE.md) first for what belongs in the core and how decisions are made.

## Set up

You need Node.js 22.12 or later (see `.nvmrc`) and pnpm 10.

```bash
corepack enable
pnpm install
pnpm build
pnpm site        # documentation site at http://localhost:4321
pnpm docs        # workshop (Storybook) at http://localhost:6006
```

Before you open a pull request, run everything CI runs:

```bash
pnpm check       # format, lint, build, typecheck, test
pnpm docs:build && pnpm site:build  # the workshop and the site must build too
pnpm --filter @caielum/site a11y    # accessibility audit of every variant (needs Chromium)
```

## Where things live

| Change                     | Edit                                               |
| -------------------------- | -------------------------------------------------- |
| A token value or new token | `packages/tokens/src/*.tokens.json`, never `dist/` |
| Component styles           | `packages/web/src/components/`                     |
| React component            | `packages/react/src/<Component>/`, with its tests  |
| Documentation pages        | `apps/site/src/pages/`                             |
| Workshop stories           | `apps/docs/src/`                                   |
| Consumer examples          | `examples/`                                        |
| Logo and brand mark        | `apps/site/public/brand/`                          |

A change is complete when every affected part moves together: token source, CSS, React, tests, documentation and examples.

### Tokens

- Follow the layers: Brand holds raw values, Alias names them, Mapped holds surface and component tokens. References flow one way: Brand ← Alias ← Mapped.
- Name component tokens `component / intent / property / state`, such as `button.primary.bg.hover`. Never put two axes in one segment: `selected.bg.disabled`, not `bg.selected-disabled`.
- Create a component token only when the property has two or more states, or a real reason to differ from the surface token.
- Spacing is numeric (`spacing.16`), not t-shirt sized.
- `pnpm --filter @caielum/tokens test` checks these rules.

### Components

- Every documented behaviour must be implemented and tested, or clearly marked as planned.
- Use the native element where one exists.
- Style with tokens only. `packages/web` tests fail if a stylesheet uses a variable that does not exist.
- Class names start with `cai-` and follow `block__part--modifier`. Internal custom properties start with `--_` and are not public API.
- Add tests for behaviour (keyboard, focus, states) and an axe check for each state.
- Add the component to the variant audit (`apps/site/src/components/<component>/a11y.audit.ts`, with Button as the reference). It renders every intent, size, content and state in Chromium with the shipped stylesheet and checks axe rules, contrast, the focus ring, target size and semantics. Run `pnpm --filter @caielum/site a11y` and commit the results in `apps/site/src/data/a11y/`; the component page shows them, and CI fails on a new failure or on results that are out of date. A failure can only be listed as known with a note saying who decides the fix.
- Document the component on the site with the component page template (`apps/site/src/components/page`, with Button as the reference), and add workshop stories in `apps/docs/src/components/`. The page covers purpose, do's and don'ts, anatomy, states, the source code (read from the packages at build time), accessibility, React API, HTML markup, tokens and known limitations.

## Branches

`main` is the only permanent branch. It is always releasable: everything on it has been reviewed and passes CI. What is in production is the latest tagged release (the npm packages and the documentation for that version), not whatever is on `main` today.

All other branches are short-lived. Each holds one coherent change, starts from an up-to-date `main`, and is deleted once it merges. Never reuse a merged branch; start a new one.

| Prefix        | Use it for                                       | Example                        | Merges into `main` |
| ------------- | ------------------------------------------------ | ------------------------------ | ------------------ |
| `feature/`    | Building or extending a component or capability. | `feature/date-picker-keyboard` | Yes                |
| `fix/`        | Correcting a specific defect.                    | `fix/dialog-focus-return`      | Yes                |
| `tokens/`     | Changing shared design values.                   | `tokens/scrim-opacity`         | Yes                |
| `docs/`       | Documentation only.                              | `docs/button-usage`            | Yes                |
| `chore/`      | Tooling, CI, dependencies and repository upkeep. | `chore/ci-cache`               | Yes                |
| `experiment/` | Trying an idea that may be thrown away.          | `experiment/date-picker-swipe` | No                 |

Name the branch after the task, not the person: `feature/input-field`, not `feature/aniket-work`.

### Component work

A component is built in several short branches, not one long-lived one. Split it into complete steps before you start, for example:

1. `feature/input-field` — the component, its states, tests and documentation page.
2. `feature/input-field-prefix` — an added capability.
3. `fix/input-field-error-announcement` — a later defect.

Each step merges on its own. Work that is usable but not settled merges with the **Experimental** status, so people can try it while the API may still change.

### Experiments

`experiment/` branches are for exploring. They never merge into `main`, and CI fails any pull request from one. If an experiment works, start a `feature/` branch from `main` and rebuild it properly, with tests and documentation, taking what you learned rather than the throwaway code.

### Releases

Release branches are not created by hand. When changesets are waiting on `main`, the release workflow opens a release pull request with the version bumps and changelogs; merging it publishes the packages and tags the version (see [Releasing](#releasing)).

If an older major version ever needs fixes after a new major ships, a `release/<major>.x` branch (for example `release/1.x`) will be created for it at that point. Until then there are none.

## Daily routine

1. Update your local `main`.
2. Create a branch with the right prefix and one clear purpose.
3. Make the complete change, committing as you go with descriptive messages.
4. Add a changeset if consumers will notice the change (see below).
5. Open a pull request using the template. Include a screenshot or preview for interface changes.
6. Fix anything the checks or review find, on the same branch.
7. **Squash and merge** into `main`, then delete the branch.

## Pull requests

A pull request is the review record, even for a solo maintainer. Explain:

- the problem and the expected outcome for users or developers,
- what changed, linking the issue where there is one,
- which components, tokens and implementations (React, HTML and CSS) are affected,
- how you verified it: tests, and a preview for interface changes (Vercel posts a preview link of the documentation site on each pull request),
- compatibility impact, documentation updates and the release note.

### Branch protection for `main`

| Rule          | Setting                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------ |
| Pull requests | Required before changes enter `main`.                                                      |
| Status checks | The CI workflow must pass.                                                                 |
| Conversations | Resolved before merging.                                                                   |
| History       | Force pushes and deletion of `main` are blocked.                                           |
| Experiments   | Pull requests from `experiment/` branches fail CI, so they cannot merge.                   |
| Approvals     | Zero while there is one maintainer. Require one when a second dependable maintainer joins. |
| Merge method  | Squash and merge.                                                                          |

## Versioning and release notes

The packages follow [Semantic Versioning](https://semver.org/). The public contract is the React props, the HTML markup and classes, the CSS variables, and the documented interaction and layout behaviour.

| Change | When                                                       |
| ------ | ---------------------------------------------------------- |
| Patch  | Fixes documented behaviour without breaking supported use. |
| Minor  | Adds an optional capability; existing use keeps working.   |
| Major  | Removes or renames a prop, class or public token.          |

Before 1.0.0, the API may still change between minor versions.

Record a release note with `pnpm changeset` whenever consumers will notice a change. To rename a token: add the new token, keep the old name as a deprecated alias, document the migration, and remove the old name in the next major release.

## Releasing

Releases use [Changesets](https://github.com/changesets/changesets). The three packages are a fixed group and always share a version.

1. Merged changesets accumulate on `main`.
2. The release workflow opens a release pull request with the version bumps and changelogs.
3. The owner reviews the release as a whole, including compatibility and migration notes, and merges it.
4. The workflow builds and publishes the packages, and the documentation for the same version, from the same commit, then tags it.

Publishing is switched off until the npm scope, licence and publishing access are settled (see [docs/open-decisions.md](docs/open-decisions.md)). The release workflow runs only when the repository variable `RELEASE_ENABLED` is `true`, and it is designed for npm trusted publishing, so no long-lived npm token is stored.
