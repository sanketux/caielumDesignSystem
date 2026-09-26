# 0005: Short-lived branches from an always-releasable main

**Status:** Accepted, 26 September 2026

## Context

An earlier proposal used `release/` branches for component work, `feature/` branches for experiments, `misc/` for documentation, and `main` as production. That raised four problems:

- `release/` conventionally means preparing a version, and Changesets already creates release pull requests. Using it for component work confuses contributors and tools.
- Long-lived component branches drift from `main`, and nearly every component change also touches shared files (tokens, the stylesheet bundle, the docs navigation), so they conflict with each other.
- If `main` must equal production, merged but unreleased work needs a separate integration branch, which is heavy for one maintainer.
- Per-component release branches imply per-component versions, which contradicts releasing the three packages together ([0001](0001-monorepo.md)).

## Decision

- `main` is the only permanent branch and is always releasable. Production is the latest tagged release.
- Every other branch is short-lived, holds one coherent change, and is deleted after a squash merge.
- Prefixes say what kind of change it is: `feature/`, `fix/`, `tokens/`, `docs/`, `chore/`, and `experiment/`.
- `experiment/` branches never merge. CI fails pull requests from them. A successful experiment is rebuilt on a `feature/` branch.
- Usable but unsettled work merges with the Experimental lifecycle status instead of waiting on a branch.
- Release pull requests come from Changesets automation. A `release/<major>.x` branch is created only if an older major version needs fixes.

## Consequences

- Components are built as a series of small pull requests rather than one long branch.
- The history on `main` reads as one squashed commit per change.
- The branch table in CONTRIBUTING.md is the reference; this record explains why.
