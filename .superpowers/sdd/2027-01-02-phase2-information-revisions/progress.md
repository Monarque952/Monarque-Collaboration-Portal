# SDD ledger — plan: D:/Mes Projets/Projets Web/Monarque-Collaboration-Portal-phase2/docs/superpowers/plans/2027-01-02-phase2-information-revisions.md

## Setup

- Branch: `monarque/phase-2-information-revisions`
- Base: `60dd3a91a6ba76faaf6b6b84e31bcae50558fbef` (`origin/main`)
- Scope: Phase 2 information requests, candidate revisions and targeted files.
- Original checkout preserved: `fix/candidate-upload-race-and-mime` contains
  uncommitted user changes and is not touched.

## Pre-flight shared interfaces

- Request state must be server-authoritative before the candidate UI consumes
  it; the same state machine is used by admin and candidate routes.
- Targeted file context is shared by the upload controller and response
  validation; the file association is checked in both paths.
- Candidate responses and audit events are committed in the same transaction
  as status changes to prevent a visible submission without a persisted audit.

## Rulings

- P2 uses immutable submitted response revisions and a mutable single draft;
  this preserves history without creating a new revision on every keystroke.
- SMTP relances are recorded with `PENDING/SENT/FAILED` in P2; automatic retry
  and outbox processing remain P3. Cost if wrong: a failed reminder needs a
  manual relance before P3, but no delivery attempt is silently lost.

## Tasks

- Task 1: complete — Prisma models/migration, DTOs, rules and private/candidate serialization. Evidence: `npm run prisma:validate --workspace @monarque-collaboration/api` passed; isolated PostgreSQL migration deploy applied all 17 migrations.
- Task 2: complete — operator create/list/detail/remind/close routes with AdminGuard, SMTP delivery state and audit events. Evidence: API service tests pass.
- Task 3: complete — candidate list/detail, draft, single submission, expiration and server-side response validation. Evidence: information-request tests cover draft, submit, duplicate, expiry and cross-candidate access.
- Task 4: complete — targeted file context is checked against request/item/category/MIME/size and persisted with upload audit. Evidence: candidate file tests include accepted context and category mismatch.
- Task 5: complete — candidate dynamic response component and internal operator tab are connected to real API contracts; no mock data added. Evidence: web production build passes.
- Task 6: complete — local typecheck/build/tests, PR #35, CI PR `53198613327`, squash merge `b8337bb75b40e2da7dc2333985c9839fd3668e32`, CI post-fusion `53199252561`, worktree and branch cleanup verified.
