# Colivius

**Shared living, made simple.**

A dedicated shared-home product for housemates, flatmates, roommates, students,
couples and other shared households. Colivius brings recurring bills, rotating
responsibility and household dates into a coherent household experience.

Domain: **colivius.com**. Colivius by **Sneat Co.**

## Product work

- [MVP feature, architecture, acceptance criteria and open questions](spec/features/shared-household/README.md)
- [Competitive landscape, matrix and differentiation strategy](spec/features/shared-household/strategy.md)
- [Implementation plan and progress](spec/plans/shared-household-mvp.md)

The product is under implementation. A validated shell or landing page does not
establish the recurring-bill, chore or membership journey as complete. The
Feature acceptance criteria require real backend persistence and an integrated
two-member Playwright journey.

## Architecture

Angular + Ionic/Capacitor provide the application; Astro and shared
`@sneat/astro` components provide marketing. One Cloudflare Worker serves the
landing at `/` and application deep links at the root of the same origin.

A household is an existing group Space with generic `groupKind=housemates`
metadata. Splitus owns allocation, Debtus owns balances and settlement, and
Calendarius owns recurrence. Colivius owns presentation and composition, not
another ledger, recurrence engine or household backend.

Mobile navigation: **Home · Bills · Chores · Calendar · More**.
