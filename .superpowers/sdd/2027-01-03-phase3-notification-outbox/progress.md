# SDD ledger — plan: D:/Mes Projets/Projets Web/Monarque-Collaboration-Portal-phase3/docs/superpowers/plans/2027-01-03-phase3-notification-outbox.md

## Setup

- Branch: `monarque/phase-3-notification-outbox`
- Base: `1c4682494b90f36c6b15d15df0baf8d03c0f6d1b` (`origin/main`)
- Original checkout preserved with unrelated uncommitted user changes.

## Pre-flight shared interfaces

- Communications, P2 requests, candidate creation and status transitions all
  need the same idempotent notification enqueue contract.
- `CommunicationDelivery` remains a compatibility projection while
  `NotificationJob` becomes the transport source of truth.
- Candidate-facing messages must be persisted before any worker attempt.

## Rulings

- Ruling: access-code secrets stay outside the generic outbox — storing a
  plaintext one-time code in a retry queue would increase credential exposure;
  the cost is that a failed code delivery requires a new code request in P3.
- Ruling: the readiness `503` remains a dependency signal, not a business
  failure — changing it would make Docker accept traffic while SMTP/Drive is
  unusable; the actual fix is to decouple business writes from SMTP.

## Tasks

- Task 1: complete locally — audit, policy and model; migration `0018` validated
  on an isolated PostgreSQL instance.
- Task 2: complete locally — durable idempotent outbox and versioned templates.
- Task 3: complete locally — worker, bounded backoff, stale-lock recovery and
  operator retry routes.
- Task 4: complete locally — candidate receipt/internal notification, official
  messages, P2 requests/reminders, candidate status transitions and access-code
  failure handling.
- Task 5: complete locally — 80 API tests pass, including conditional claim
  concurrency, SMTP failure, retry exhaustion and delivery projections.
- Task 6: in verification — documentation, CI/PR, post-merge verification and
  branch/worktree cleanup remain.
