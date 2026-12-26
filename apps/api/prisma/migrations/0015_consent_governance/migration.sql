-- Consent records need a source and a revocation marker so each acceptance can
-- be audited independently from the candidate's overall withdrawal request.
ALTER TABLE "Consent"
ADD COLUMN "source" TEXT NOT NULL DEFAULT 'PUBLIC_APPLICATION',
ADD COLUMN "revokedAt" TIMESTAMP(3);

CREATE INDEX "Consent_candidateId_kind_revokedAt_idx"
ON "Consent"("candidateId", "kind", "revokedAt");
