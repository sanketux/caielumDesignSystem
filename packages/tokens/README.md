# @sanketux/tokens

Caielum design tokens as CSS variables, typography classes, JavaScript constants and JSON.

```css
@import '@sanketux/tokens/css'; /* :root variables, including responsive spacing */
@import '@sanketux/tokens/css/typography'; /* .cai-text-* classes */
```

```ts
import { colorPrimaryPrimaryMain, spacing16 } from '@sanketux/tokens';
```

`@sanketux/tokens/json` is a flat list of every token with its CSS variable, resolved value, reference and description.

## Source

`src/` holds the reviewed source as W3C design tokens JSON, one file per layer:

| File                     | Layer                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `brand.tokens.json`      | Raw values: colour ramps, font families and weights, the numeric scale, border widths.   |
| `alias.tokens.json`      | Roles: primary, secondary, accent, neutral and status colours, radius, spacing, strokes. |
| `mapped.tokens.json`     | Surface and component tokens, named component / intent / property / state.               |
| `responsive.tokens.json` | Page rhythm with tablet and desktop values.                                              |
| `typography.tokens.json` | The 34 text styles.                                                                      |
| `effects.tokens.json`    | Elevation shadows and gradients.                                                         |
| `layout.tokens.json`     | Grids and provisional breakpoints.                                                       |

References flow one way: Brand ← Alias ← Mapped. `pnpm test` enforces it.

`pnpm build` runs Style Dictionary (see `build.js`) and writes `dist/`. Never edit `dist/`.

Proprietary: for Caielum's own products. Published privately to GitHub Packages; see the documentation site's Installation page for access.
