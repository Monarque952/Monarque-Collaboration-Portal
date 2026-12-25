CREATE TABLE "CandidateMessage" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "visibleToCandidate" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CandidateMessage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CommunicationDelivery" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'EMAIL',
    "recipient" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "attemptedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommunicationDelivery_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CandidateMessage_candidateId_createdAt_idx" ON "CandidateMessage"("candidateId", "createdAt");
CREATE INDEX "CommunicationDelivery_messageId_createdAt_idx" ON "CommunicationDelivery"("messageId", "createdAt");
ALTER TABLE "CandidateMessage" ADD CONSTRAINT "CandidateMessage_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CommunicationDelivery" ADD CONSTRAINT "CommunicationDelivery_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "CandidateMessage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
