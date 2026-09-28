# Changesets

Every pull request that changes what consumers install needs a changeset. Run `pnpm changeset`, pick the packages, choose patch, minor or major, and write one or two sentences a consumer would understand.

The three published packages (`@sanketux/tokens`, `@sanketux/web`, `@sanketux/react`) are a fixed group: they always release together with the same version number.

See [CONTRIBUTING.md](../CONTRIBUTING.md#versioning-and-release-notes) for how to choose the version category.
