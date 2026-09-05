---
format: https://specscore.md/plan-specification
status: Executing
---

# Plan: Colivius shared household MVP

**Status:** Executing
**Source Feature:** shared-household
**Date:** 2026-09-05
**Owner:** alex
**Supersedes:** —

## Summary

Deliver the smallest coherent shared-household journey in [the owning Feature](../features/shared-household/README.md#journey-and-observable-results), from create/invite to linked recurring bills, rotating chores and a shared calendar. Implementation and competitive falsification proceed together; provider gaps remain explicit prerequisites.

## Approach

Use isolated WB worktrees for product presentation, generic Space classification, and reusable Calendarius responsibility. Coordinate financial contracts with the active Splitus owner. Land reviewed compatible changes through one merger lane per target. Root marketing remains separate from the application route, on one Cloudflare origin. Full move-out and secondary household features remain hypotheses, not MVP implementation.

## Tasks

### Task 1: Establish household and membership contracts

**Id:** household-contracts

**Verifies:** shared-household#ac:household
**Status:** in_progress

Implement generic groupKind in existing shared models/create/read paths, propagate summaries, test absent legacy value, non-group rejection and persisted create/cold reload. Reuse invites/leave with account retention. Coordinate released provider pins with Splitus owner.

### Task 2: Build Colivius application foundation

**Id:** app-foundation

**Verifies:** shared-household#ac:navigation, shared-household#ac:household
**Status:** in_progress

Adapt current Angular/Ionic composition patterns, auth and Space navigation. Own UX, five tabs, household chooser/create/join, More/Housemates. Test deep links, failure states and auth draft preservation.

### Task 3: Integrate Bills and dashboard

**Id:** bills-integration

**Verifies:** shared-household#ac:bills, shared-household#ac:dashboard
**Status:** planning

Wait for agreed published Splitus/Calendarius/Debtus exports; consume exact contracts without redesigning recurrence. Render one truthful obligation lifecycle, month history and household balance. Test actual recurring electricity splits and changes.

### Task 4: Implement generic rotating responsibility and Chores

**Id:** chores

**Verifies:** shared-household#ac:chores, shared-household#ac:dashboard
**Status:** in_progress

Extend Calendarius if the contract audit supports it; reusable rotation plus occurrence completion/history, existing recurrence projection and HTTPS authority. Test weekly sequence, time boundaries, retries, member removal refusal/handling and cross-user visibility.

Compose the shared Contactus selector for fixed and ordered rotating member assignment, filtering to active user-backed household person contacts with the member role and checking Space membership. Reuse or narrowly extract Calendarius schedule controls while keeping pricing and tags out of the chore flow. Integrate the delegated Listus Buy/Do templates through their published happening-link contract: Wednesday shopping adds missing Buy items; Saturday cleaning restores completed Do items; both retain active/extras, avoid duplicates and per-occurrence lists, and use revision-aware retries that never reopen a post-success completion.

### Task 5: Strategy and Astro landing

**Id:** strategy-landing

**Verifies:** shared-household#ac:strategy, shared-household#ac:landing
**Status:** in_progress

Source-linked focused competitive analysis informs a bills-first marketing page. Use shared Astro chrome and edge routing. Build and verify responsive render, CTA route destinations and reserved-path behavior.

### Task 6: Integrated real-backend journey and landing receipts

**Id:** integrated-journey

**Verifies:** shared-household#ac:journey, shared-household#ac:household, shared-household#ac:bills, shared-household#ac:chores, shared-household#ac:dashboard
**Status:** planning

Extend Playwright, use isolated emulator data through actual HTTPS writes and membership-gated reads; assert both users and no-action updates, then cold reload. Verify exact remote target checks and clean finished worktrees. Report provider, deployment or journey gaps as incomplete; compilation alone is not completion.

## Open Questions

See the owning [Feature Open Questions](../features/shared-household/README.md#open-questions).

---
*This document follows the https://specscore.md/plan-specification*
