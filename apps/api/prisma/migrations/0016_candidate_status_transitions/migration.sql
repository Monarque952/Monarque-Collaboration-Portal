ALTER TABLE "CandidateStatusHistory"
ADD COLUMN "changedByRole" TEXT NOT NULL DEFAULT 'LEGACY',
ADD COLUMN "ruleVersion" TEXT NOT NULL DEFAULT 'legacy.v1',
ADD COLUMN "idempotencyKey" TEXT;

CREATE UNIQUE INDEX "CandidateStatusHistory_idempotencyKey_key"
ON "CandidateStatusHistory"("idempotencyKey");
