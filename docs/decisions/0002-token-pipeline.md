# 0002: Token source and generated outputs

**Status:** Accepted, 26 September 2026

## Context

The design file holds tokens as variables in four collections (Brand, Alias, Mapped, Responsive), plus text, effect, gradient and grid styles that are not variables. Code needs CSS variables, typography classes, JavaScript constants and data for the documentation. Outputs edited by hand drift.

## Decision

- The reviewed source is W3C design tokens JSON in `packages/tokens/src`, one file per layer, keeping the design file's names and layering.
- Style Dictionary generates every output: `tokens.css` (with the Responsive layer's tablet and desktop values in media queries), `typography.css`, `tokens.js` with type declarations, and `tokens.json` for the docs.
- CSS keeps the reference chain: `--cai-button-primary-bg-default: var(--cai-color-primary-primary-main)`, which in turn is `var(--cai-color-navy-900)`.
- Colours are written exactly as authored.
- The first import came from the design file on 26 September 2026. From now on, an approved design change enters through a pull request that edits the source.
- Tests enforce the Read me's rules: Brand has no references, Alias points at Brand (or Alias, for the border-color family only), Mapped points at Alias (or Brand, for type metrics only), and names are lowercase kebab-case.

## Consequences

- Generated files are never committed or edited; `dist/` is ignored.
- Descriptions travel with tokens into the CSS comments and the docs.
- Keeping the design file's names means some awkward CSS names, such as `--cai-color-primary-primary-main`. Renaming is a breaking change and follows the deprecation route in CONTRIBUTING.md.
- Differences found in the design file are recorded in the audit, with how the source handles each.
