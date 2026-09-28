# @sanketux/web

The Caielum stylesheet, for HTML, PHP and other server-rendered pages. `@sanketux/react` uses the same CSS.

| File              | Contents                                                                    |
| ----------------- | --------------------------------------------------------------------------- |
| `caielum.css`     | Tokens, typography classes and every component. Styles only `cai-` classes. |
| `caielum.min.css` | The same, minified.                                                         |
| `base.css`        | Optional page defaults: body font, text colour, background and box sizing.  |

```html
<link rel="stylesheet" href="/assets/caielum.min.css" />

<button class="cai-button cai-button--primary cai-button--md" type="button">
  <span class="cai-button__label">Pay now</span>
</button>
```

Fonts are not included: load Aspekta and Ubuntu Bold in your page. See the documentation site for each component's markup.

Proprietary: for Caielum's own products. Published privately to GitHub Packages; see the documentation site's Installation page for access.
