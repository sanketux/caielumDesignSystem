# Governance

## Ownership

Sanket owns and maintains the Caielum Design System, and:

- decides what belongs in the core system,
- confirms consequential interaction and API decisions,
- reviews and merges pull requests,
- decides when to release.

Anyone can propose a change. Automated checks provide evidence that a change meets its stated requirements; they do not make product or design decisions.

## Scope

Version one covers the shared foundations and the core component system.

| Layer                 | Responsibility                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Foundations           | Colour, typography, spacing, radius, borders, gradients, effects, icons and other approved shared styles.             |
| Core components       | Generic controls such as buttons, inputs, selection controls, alerts, dialogs, bottom sheets and date pickers.        |
| Common behaviour      | Selection, focus, keyboard interaction, validation display and responsive behaviour that belong to the component.     |
| Product configuration | Products supply their own rules and data through documented options. Product-specific patterns stay with the product. |

**The test for the core:** if adding a new holiday theme would change it, it does not belong here.

Product rules never become unconditional core behaviour. For example, the date picker defines how dates are selected, how users move between months, how focus behaves and how restrictions are supplied. A holiday product supplies its own booking window; the holiday product's 15-day booking rule is not a core rule.

Out of scope for version one: dark mode or a second theme, languages other than English, and product-specific documentation. Flights, hotels and forex are possibilities for later versions.

Necessary corrections and extensions to the existing design are part of completing the core. Material new component scope needs a proposal.

## How changes enter the system

| Change                      | Expected record                                                                    |
| --------------------------- | ---------------------------------------------------------------------------------- |
| Documentation correction    | A focused pull request explaining the correction.                                  |
| Behaviour or visual bug     | A reproducible issue stating the intended behaviour, and a linked fix.             |
| New component or capability | A proposal covering the use case, existing alternatives, API, examples and upkeep. |
| Breaking change             | A proposal covering affected consumers, transition options and migration steps.    |

Use the issue templates for each. A core addition must solve a generic interface need with a clear contract; future product ideas do not add speculative components to the current release.

## Design and code alignment

- Visual decisions are explored and approved in the design file.
- The released behaviour is whatever is in this repository.
- An approved change arrives through one pull request that updates the token source or code, the examples, the tests and the documentation together.
- Draft design work never silently changes a published package.
- `main` is always releasable, and production is the latest tagged release. Work reaches `main` through short-lived branches; experiments never merge. The branch rules are in [CONTRIBUTING.md](CONTRIBUTING.md#branches).
- Internal design-file references stay out of this repository. Public documentation explains design rationale without linking to the design source.

## Component lifecycle

| Status       | Meaning                                                                       |
| ------------ | ----------------------------------------------------------------------------- |
| Draft        | The design or behaviour is still being defined.                               |
| Experimental | Available to try. The API may still change.                                   |
| Stable       | Meets the documented support and release requirements below.                  |
| Deprecated   | Still supported within a stated window, with a replacement or migration path. |

Status is recorded separately for React and for HTML and CSS. Product adoption is a separate fact: a component can be Stable while it waits for production use. Describe each accurately, and never claim adoption or business outcomes that have not happened or been measured.

### Requirements for Stable

- The package installs, and its documented examples run, in a clean environment.
- Keyboard, focus, validation and state changes work as documented.
- Responsive behaviour and supported browsers have been checked.
- Accessibility has automated evidence and a manual keyboard and screen reader review.
- Usage guidance, code examples, known limitations and release notes match the implementation.

## Decisions that need confirmation

Start from established conventions. Bring consequential choices to Sanket with a recommendation and a working example, for example whether unfinished input survives closing an overlay, or how a date range is committed. A default convention must not silently invent a business rule. Once decided, record the decision on the component's documentation page so product teams do not have to settle it again.

Open project-level decisions are tracked in [docs/open-decisions.md](docs/open-decisions.md). Architecture decisions are recorded in [docs/decisions](docs/decisions).

## Support and maintenance

- Incoming issues are reviewed regularly. Defects in supported behaviour come first.
- Releases happen when a coherent set of changes is ready; a merge does not force a release.
- The current major version is supported, with migration guidance from the previous one. A broader commitment will follow real adoption.

## Changing this document

Changes to governance go through a pull request, like any other change, and need the owner's approval.
