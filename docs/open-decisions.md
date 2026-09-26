# Open decisions

Decisions still to be settled, and where the repository stands in the meantime. When one is settled, record the outcome here (and in an architecture decision record if it shapes the code), then remove any provisional marker from the code.

| Item                          | Current position in the repository                                                                                                                                                                                                                                                           | Needed before                  |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Visual direction for the site | Three Button-page wireframes were proposed. The site uses a branded Storybook: light surfaces, navy text, soft corners.                                                                                                                                                                      | Settling the docs architecture |
| Documentation architecture    | Storybook with MDX pages. A custom or hybrid site remains open ([ADR 0003](decisions/0003-documentation-site.md)).                                                                                                                                                                           | Hosting                        |
| Browser and device policy     | Provisional: last two versions of Chrome and Safari, desktop and mobile. Provisional breakpoints: tablet 744px, desktop 1024px.                                                                                                                                                              | Compatibility testing          |
| npm scope and access          | `@caielum/*` is provisional; availability is unconfirmed. Packages are at 0.0.0.                                                                                                                                                                                                             | Publishing                     |
| Licence                       | Public reuse approved in principle. Packages are marked `UNLICENSED` until terms are chosen.                                                                                                                                                                                                 | Public distribution            |
| Fonts                         | The stylesheet names Aspekta and Ubuntu but loads neither. Aspekta is not on npm.                                                                                                                                                                                                            | Public distribution            |
| Icons and illustrations       | Not packaged. Source and licence to confirm (audit S2, S3).                                                                                                                                                                                                                                  | Components that need icons     |
| Hosting and address           | Vercel, through its GitHub integration (`vercel.json`): a preview for every pull request, and `main` as the unreleased development preview. Still open: the plan (Hobby is for non-commercial use only), the domain, and deploying production from release tags once versions are published. | Public launch                  |
| Schedule and running costs    | No launch date or budget agreed.                                                                                                                                                                                                                                                             | Delivery and hosting plans     |
| Release automation            | Workflow written for Changesets and npm trusted publishing, switched off until the items above are settled.                                                                                                                                                                                  | Publishing                     |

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
