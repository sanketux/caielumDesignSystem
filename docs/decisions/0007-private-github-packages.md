# 0007: Proprietary packages, published privately to GitHub Packages

**Status:** Accepted, 28 September 2026. Settles the npm scope, licence and release automation items in [open decisions](../open-decisions.md).

## Context

The three packages were built as `@caielum/tokens`, `@caielum/web` and `@caielum/react`, marked `UNLICENSED`, at version 0.0.0, with a release workflow written for public npm and switched off. The owner decided the design system is proprietary: only Caielum's own products use it, and it is not published to the public npm registry.

GitHub Packages hosts private npm packages, but only under a scope that matches the GitHub account owning the repository. This repository belongs to the personal account `sanketux`.

## Decision

- The packages are renamed `@sanketux/tokens`, `@sanketux/web` and `@sanketux/react`. They stay a fixed group that always shares a version. Class names (`cai-`), CSS variables (`--cai-`) and component names do not change.
- The licence stays `UNLICENSED`, npm's marker for a package that others may not use.
- Each package publishes to `https://npm.pkg.github.com` (`publishConfig.registry`), linked to this repository through its `repository` field, so it inherits the repository's access.
- The release workflow publishes with the workflow's own `GITHUB_TOKEN` (`packages: write`). No token is stored. It still runs only when the repository variable `RELEASE_ENABLED` is `true`.
- The private workspace packages (`@caielum/site`, `@caielum/docs` and the examples) keep their names: they are never published.
- The documentation site stays public, including the component source it shows. The licence, not the site, restricts use.

## Consequences

- Installing the packages needs a GitHub token with `read:packages` from someone with access to this repository: in each developer's `.npmrc` through an environment variable, and as a secret in the CI and hosting of every app that builds with them.
- Moving the repository to a GitHub organisation later would change the scope again, to the organisation's name.
- The first release is 0.1.0: the pending changesets are all minor.
