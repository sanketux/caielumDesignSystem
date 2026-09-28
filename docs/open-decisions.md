# Open decisions

Decisions still to be settled, and where the repository stands in the meantime. When one is settled, record the outcome here (and in an architecture decision record if it shapes the code), then remove any provisional marker from the code.

| Item                          | Current position in the repository                                                                                                                                                                                                                                                           | Needed before                       |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Visual direction for the site | Approved: a soft, custom layout (mock-up of the Button page, 26 September 2026).                                                                                                                                                                                                             | Done                                |
| Documentation architecture    | Decided: custom Astro site, with Storybook kept as the workshop ([ADR 0006](decisions/0006-custom-documentation-site.md)).                                                                                                                                                                   | Done                                |
| Browser and device policy     | Provisional: last two versions of Chrome and Safari, desktop and mobile. Provisional breakpoints: tablet 744px, desktop 1024px.                                                                                                                                                              | Compatibility testing               |
| npm scope and access          | Decided: `@sanketux/*`, published privately to GitHub Packages ([ADR 0007](decisions/0007-private-github-packages.md)). Packages are at 0.0.0 until the first release.                                                                                                                       | Publishing                          |
| Licence                       | Decided: proprietary. Packages are `UNLICENSED` ([ADR 0007](decisions/0007-private-github-packages.md)).                                                                                                                                                                                     | Public distribution                 |
| Fonts                         | The docs site hosts Aspekta and Ubuntu, with their licences. The packages name the fonts but do not ship them yet.                                                                                                                                                                           | Public distribution of the packages |
| Icons and illustrations       | Not packaged. Source and licence to confirm (audit S2, S3).                                                                                                                                                                                                                                  | Components that need icons          |
| Hosting and address           | Vercel, through its GitHub integration (`vercel.json`): a preview for every pull request, and `main` as the unreleased development preview. Still open: the plan (Hobby is for non-commercial use only), the domain, and deploying production from release tags once versions are published. | Public launch                       |
| Schedule and running costs    | No launch date or budget agreed.                                                                                                                                                                                                                                                             | Delivery and hosting plans          |
| Release automation            | Ready: publishes to GitHub Packages with the workflow’s own token. Switched off until the repository variable `RELEASE_ENABLED` is `true`.                                                                                                                                                   | Publishing                          |

## Design file findings awaiting a decision

See the [audit](audit/2026-09-26-design-file-audit.md): scrim opacity (A2), elevation set (A3), raw colours (A4), Mapped-to-Brand exceptions (A5), weight naming (A6), overline case (A7), page margins (A8), and the date picker's booking rule (P1).

## Button decisions awaiting confirmation

These follow established conventions and are implemented, but the owner has not confirmed them yet.

| Decision                                                                                           | Why                                                                                 |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `type` defaults to `button`, not the HTML default `submit`.                                        | A button inside a form never submits it by accident.                                |
| Icon-only buttons are a separate `IconButton` component, not an `iconOnly` prop.                   | TypeScript can require `aria-label`, so an unlabelled icon button cannot compile.   |
| Loading sets `aria-busy` and `aria-disabled`, keeps focus, keeps the label and ignores activation. | Matches the design (spinner in the leading slot) and the spec note to retain focus. |
| Destructive Loading uses the default destructive border (audit B2).                                | Consistent with the other intents.                                                  |
