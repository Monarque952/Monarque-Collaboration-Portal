# SDD ledger — plan: D:/Mes Projets/Projets Web/Monarque-Collaboration-Portal-phase1/docs/superpowers/plans/2027-01-01-portal-evolution-execution.md

## Setup

- Branch: `monarque/phase-1-status-transitions`
- Base: `01e243941047c211a69dc847de375669ea7578a4` (`origin/main`)
- Scope: Phase 1 only; backend and contract first, frontend direct from the validated contract. Figma is optional for a later visual reconstruction.
- Original checkout preserved: `fix/candidate-upload-race-and-mime` contains user changes and is not touched.
- The official SDD workspace script could not resolve the Windows worktree `.git` indirection under WSL; the ledger is created manually at the same ignored workspace path and remains scoped to this plan.

## Pre-flight shared interfaces

- P1.1 → P1.2: the canonical status vocabulary and historical mappings must exist before transition rules are encoded. Decision: preserve all existing `CandidateStatus` values and add a compatibility layer; no silent enum rename.
- P1.2 → P1.3: the transition graph, role restrictions, required reasons and terminal states are inputs to the service. Decision: encode one versioned server-side rule table and reject any edge not explicitly present.
- P1.3/P1.4 → P1.5: atomic transition writes must include immutable history, audit metadata, rule version and idempotency key before final-decision protections are declared complete.
- P1.3/P1.4 → P1.6: concurrency and idempotency tests consume the conditional update and unique transition key contract.
- P1.7 → P1.8: compatibility findings determine migration notes and API contract wording.
- P1.8 → P1.9: the direct frontend implementation must use the final API vocabulary and permission errors. Figma is optional and cannot block delivery.

## Rulings

- Ruling: keep the existing 14 enum values as canonical storage values — the repository already contains historical candidates and renaming them would create a lossy migration; human-readable labels can evolve separately.
- Ruling: make `NOT_SELECTED`, `COLLABORATION_PROPOSED` and `ARCHIVED` decision-maker-only; reviewers may progress and triage dossiers but cannot apply terminal business decisions. Cost if wrong: a workflow needing reviewer closure would require a later role-policy adjustment, but this protects the explicit single final decision-maker rule.
- Ruling: require a non-empty reason for final decisions, archive, withdrawal and information requests; other workflow moves may omit it. Cost if wrong: some internal transitions will have less context, while mandatory reasons remain on consequential changes.
- Ruling: use an optional unique idempotency key on status history and a conditional status update inside a serializable transaction. Cost if wrong: clients that do not send a key remain at-least-once safe through the state condition, while retried keyed requests are deterministic.
- Ruling: remove Figma as a release blocker for P1. Build the frontend directly from the validated API contract; a future Figma file may reconstruct the visual composition only and must not change backend rules. Cost if wrong: a later visual reconstruction may require UI adjustments, but no backend divergence is introduced.

## Tasks P1.1–P1.9

- Status: Phase 1 delivered on `origin/main` at merge commit `92062f6`; PR CI and post-merge CI are green.
- P1.1 vocabulary/mapping: delivered; canonical enum values preserved and labels documented.
- P1.2 rules/roles/reasons: delivered; versioned transition graph implemented.
- P1.3 atomic transition service/history: delivered; Serializable transaction and conditional update implemented.
- P1.4 rule version and audit: delivered; immutable history fields and audit metadata added.
- P1.5 human final decisions: delivered; final statuses restricted to DECISION_MAKER with required reason.
- P1.6 transition tests: delivered; positive, negative, concurrent and idempotent tests pass in CI.
- P1.7 compatibility/read model: delivered; legacy defaults preserve existing rows and status-options exposes server rules.
- P1.8 API contract/migration documentation: delivered; migration 0016 and API/policy docs updated.
- P1.9 status/error/confirmation perimeter: delivered directly without Figma; status options, role filtering, required reasons, human-decision messaging and idempotent mutations are wired to the backend contract.

## Evidence recorded

- Local baseline after dependency installation and Prisma generation: 49/49 tests passed.
- Phase 1 targeted suite: 7/7 tests passed after the idempotency-key length guard.
- Full API suite after Phase 1 changes: 61/61 tests passed; build passed.
- Reproducible PostgreSQL 17 integration run `apps/api/test/admin-status-transition.integration.mjs`: migration deploy succeeded; real transition, idempotency, unique-key replay and concurrent transitions passed; synthetic candidate and temporary container removed.
- Figma file created for the vertical: https://www.figma.com/design/qrMMU5j8jxCo3CjpMSDoUi
- PR #33 CI on exact head `7ffae46`: passed in run `53191659676`.
- PR #33 merged into `main` at `92062f6`; post-merge CI passed in run `53192348339`.
- The temporary branch and phase worktree were removed after the post-merge verification; the original user checkout was preserved.
- Frontend implementation: `docs/phase1-frontend-status-transition.md`; web typecheck and production build passed; API suite remains 61/61.
