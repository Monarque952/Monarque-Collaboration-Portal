CREATE TABLE "CandidateDraft" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CandidateDraft_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CandidateDraft_tokenHash_key" ON "CandidateDraft"("tokenHash");
CREATE INDEX "CandidateDraft_expiresAt_idx" ON "CandidateDraft"("expiresAt");

ALTER TABLE "CandidateFile" ADD COLUMN "category" TEXT NOT NULL DEFAULT 'OTHER';
