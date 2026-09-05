---
format: https://specscore.md/feature-specification
status: Implementing
---

# Feature: Shared household MVP

> [SpecScore.**Studio**](https://specscore.studio): | [Explore](https://specscore.studio/app/github.com/sneat-co/colivius/spec/features/shared-household?op=explore) | [Edit](https://specscore.studio/app/github.com/sneat-co/colivius/spec/features/shared-household?op=edit) | [Ask question](https://specscore.studio/app/github.com/sneat-co/colivius/spec/features/shared-household?op=ask) | [Request change](https://specscore.studio/app/github.com/sneat-co/colivius/spec/features/shared-household?op=request-change) |
**Status:** Implementing
**Source Ideas:** —

## Summary

A persistent shared home with recurring bills, fair responsibility and a shared calendar.

## Problem

Shared households coordinate recurring bills, responsibility and dates across expense splitters, chats and calendars. One member often reconciles this manually. Colivius must reduce that work without asking everyone to learn the underlying Sneat extensions. The home continues to exist when members change.

See [competitive strategy](strategy.md) for current evidence, counterexamples and the hypotheses that could disprove this thesis.

## Behavior

### Product and positioning

**Colivius — Shared living, made simple.** Domain: colivius.com. Adults sharing a home: housemates, flatmates, roommates, students, couples and households containing multiple families. Recommended acquisition promise: know what is due, who pays, and what each housemate owes every month. Colivius by Sneat Co. is secondary attribution.

### Journey and observable results

1. “Open Colivius.” The public landing explains shared living and offers create/join. Opening an invite preserves its household and invitation identity through sign-in.
2. “Sign in or create account.” Existing Sneat authentication establishes the account. Household form drafts can be filled before auth and survive the submit/sign-in transition; anonymous auth is not used.
3. “Create a household OR join through an invite.” The backend persists one group Space with `groupKind=housemates`; the creator sees household Home. A joining housemate sees that same Space after acceptance, without manual refresh.
4. “Add/invite housemates.” Membership and invitation infrastructure establish real members; an invitation alone is not proof of acceptance. Both actors see the household.
5. A recurring electricity obligation is created using Splitus and a Calendarius happening, split between members. Bills shows the payer, due date, expected/actual amount and shares. Payment and amount-change state remain distinct. Debtus supplies balances and settlement.
6. A weekly bathroom chore rotates among selected active members. Chores shows whose turn it is, due date, description and completion/history; completion persists once under retry. The next assignment follows a documented schedule policy, not browser-local state.
7. With no additional copying or refresh, upcoming bill/chore information appears on Home and relevant happenings appear in Calendar.
8. Epilogues: one user closes and reopens the app; persisted data reloads from URL/account/Space. Another leaves the household: their account survives and the home/history is retained. No silent debt forgiveness or reassignment of historical obligations. Full move-out settlement/keys/deposits are later scope.
9. Alice opens Wednesday groceries and explicitly applies its regular-items template to one ongoing To buy list. Missing Milk and Bread are added, completed matches are restored, active matches and unrelated extras remain, and duplicates are not created. A retry of the same request does not reopen an item completed after the first successful apply; a later deliberate click may restore it again.
10. The same reusable flow applies a Saturday cleaning template with Kitchen sink and Toilet to an ongoing To Do list. Cancelling changes nothing; failure leaves the action reachable and shows recovery feedback. Checklist state does not automatically complete a chore.

### Navigation and flow map

`/` marketing → `/home` household chooser → create or invite acceptance → `/space/group/:spaceID/home`.

Household tabs: **Home | Bills | Chores | Calendar | More**. Home prioritizes upcoming obligations and responsibilities, not a module catalog. More contains Housemates, Shopping and Household settings when those routes are functional. Calendar is the existing Calendarius surface. Creates navigate to returned entity IDs; failures retain inputs with visible recovery. Deep links work after cold reload.

### Architecture and reuse

- Product repo `sneat-co/colivius`: Angular/Ionic/Capacitor composition and opinionated presentation; Astro marketing using `@sneat/astro`. Cloudflare serves one assembled origin with landing `/` and root-mounted application deep links.
- Spaceus/Core owns `type=group`, generic `groupKind` metadata, membership lifecycle and authorization. Recovered approved kinds: general, friends, event, housemates. No new top-level Space type and no personal-root household records.
- Splitus owns bills and allocation; Debtus owns money, balances and settlement; Calendarius owns recurrence and happenings. Colivius composes their published contracts, never imports another backend implementation.
- Calendarius owns reusable scheduled responsibilities, rotating assignment, and occurrence completion. Colivius adds no recurrence engine.
- Contactius user concepts reuse the existing internally named Contactus packages (people/providers/invitations). Listus supplies Shopping; Assetus and Budgetus are later optional depth. No renaming internal extensions.
- Chore assignees use the shared Contactus member selector, filtered to active user-backed household person contacts with the member role and verified against Space membership. Any selector change remains reusable; Colivius does not introduce a private member picker.
- Listus owns reusable same-Space list templates and an explicit idempotent apply operation. Calendarius happenings hold only validated related references/actions; Calendarius never copies list items or schedules template application.
- Clients read membership-gated Firestore; all mutations use existing Sneat Go HTTPS endpoints. Sneat Go remains composition/wiring only.

### Coordination evidence, 5 September 2026

The active “Resume Debtus Splitus work” owner confirmed extraction and recurrence APIs are unfinished. Active financial worktree: `debtus/.worktrees/splitus-ledger-boundary-20260905`; Colivius does not edit it. Recovered source plans live in the Backstage `splitus-financial-authority-20260902` worktree, including `spec/plans/splitus-housemates-utilities.md`. The owner explicitly assigned generic groupKind implementation to this effort; provider versions will be reported back for consumption. Generic groupKind was published in sneat-core-modules v0.72.0 from verified source; consumer package pins still require their own release receipt. No finalized recurrence exports are assumed.

### Explicit non-goals

No second recurrence/ledger/auth system, generic module launcher, chat, points/leaderboards, payment rails/bank integrations, full budgeting, maintenance workflow, document management, sophisticated assets, deposits/keys/inventory/meter-photo move-out workflows or broad integrations. Record those as future product hypotheses; do not ship dead menu entries. No fixture-backed production UI. Preview availability is honest until the integrated journey is proven.
List templates do not create per-occurrence lists, run automatically, remove destination extras, or couple checklist completion to chore completion.

## Acceptance Criteria

### AC: household

Real authenticated create/join persists a group housemates Space, invitations resolve to the same household, and leave preserves account and household. Legacy groups remain valid. Reuse Contactus self-removal; preserve its refusal to remove the last member so a household cannot become unreachable. A rejected leave keeps the user in the household and explains the failure.
### AC: navigation

Five specified tabs remain reachable on mobile and cold deep links; Bills and Chores are first-class, with no leaked extension names.
### AC: bills

Recurring electricity shows due/payer/shares, expected versus actual amounts, Debtus balances and settlement, using the agreed published Splitus/Calendarius contracts.
### AC: chores

Weekly selected-member rotation, due date/time, completion and history persist via reusable platform endpoints with membership checks and retry safety.
### AC: happening list templates

A Wednesday shopping happening adds missing Buy-template items to its existing household list; a Saturday cleaning happening restores completed Do-template items to its existing list. Existing active and extra items remain, no duplicates or per-occurrence lists are created, and a retry does not reopen an item completed after the first successful response.
### AC: dashboard

Home and Calendar derive upcoming household bill/chore happenings without a second copy or recurrence engine.
### AC: reusable lists

An authenticated household member can explicitly apply a linked Listus template to an ongoing To buy or To Do list. One transaction adds missing items, restores completed matches, retains active matches and unrelated extras, and creates no duplicates. Same-request retry is read-only after the first commit; a fresh request represents a new click. Source, destination and happening links are restricted to the same Space.
### AC: landing

Astro landing at `/` explains Colivius, create/join CTAs reach real app routes; shared Cloudflare routing preserves application deep links and reserved content 404s.
### AC: journey

Existing Playwright infrastructure walks two-member household create/invite acceptance, recurring bill split, weekly rotation, Home/Calendar, and reload with real local backend persistence. Missing provider contracts mean this AC remains incomplete; mocked route tests do not satisfy it.
### AC: strategy

Current source-linked competitor/DIY analysis ranks at most five differentiators, distinguishes user value from execution/distribution hypotheses, records non-goals and falsification tests.

## Open Questions

1. Do recurring bills cause enough shared-house pain to displace standing transfers plus Splitwise? Observe month-close in 8–12 households; measure invitation acceptance and non-organizer week-four usage.
2. Do competitor products already handle member replacement, historical access and recurring-share transfer well? Trial Flatmate Flow, Flatastic, OurFlat and Homsy before claiming a gap.
3. What should departing members still see of household financial history and their own contributions? Apply existing membership semantics for MVP; a broader policy requires an explicit product decision.
4. For a rota, should a missed occurrence preserve the next scheduled person's turn or carry responsibility forward? Initial implementation assumption: schedule-indexed turns; do not present this as a founder ruling. Test fairness with adults before automatic membership-transition behavior.
5. Is continuity a purchase driver or merely an occasional convenience? Interview households with a recent member change.
6. Can the Sneat platform deliver one coherent bill lifecycle faster than a focused competitor? Measure cross-module defects and delivery time; reuse is not assumed mature.
7. Which pricing unit supports adoption: free household core, household subscription or another model? No price promise before testing.
8. Future hypotheses: move-in/out, deposits, keys, meter readings, room/asset handover, documents, maintenance, house info, polls and consumables. Preserve household links now; no additional MVP workflow.
9. How should the final household manager transfer responsibility or close a home? Existing Contactus prevents removal of the last user, but last-manager succession is not resolved by that guard. Do not invent automatic ownership transfer or household deletion in this MVP.

---
*This document follows the https://specscore.md/feature-specification*
