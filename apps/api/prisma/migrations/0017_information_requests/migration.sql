CREATE TABLE "InformationRequest" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "candidateMessage" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "dueAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdBy" TEXT NOT NULL,
    "closedBy" TEXT,
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "InformationRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InformationRequestItem" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "inputType" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,
    "acceptedMimeTypes" TEXT[] NOT NULL,
    "maxSizeBytes" INTEGER,
    "fileCategory" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InformationRequestItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InformationRequestRevision" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InformationRequestRevision_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InformationResponse" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "payload" JSONB NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "InformationResponse_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InformationRequestReminder" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "sentBy" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "message" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveredAt" TIMESTAMP(3),
    CONSTRAINT "InformationRequestReminder_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "CandidateFile"
ADD COLUMN "informationRequestId" TEXT,
ADD COLUMN "informationItemKey" TEXT;

CREATE UNIQUE INDEX "InformationRequestItem_requestId_key_key"
ON "InformationRequestItem"("requestId", "key");
CREATE UNIQUE INDEX "InformationRequestRevision_requestId_version_key"
ON "InformationRequestRevision"("requestId", "version");
CREATE UNIQUE INDEX "InformationResponse_requestId_revision_key"
ON "InformationResponse"("requestId", "revision");
CREATE INDEX "InformationRequest_candidateId_status_idx"
ON "InformationRequest"("candidateId", "status");
CREATE INDEX "InformationRequest_candidateId_dueAt_idx"
ON "InformationRequest"("candidateId", "dueAt");
CREATE INDEX "InformationRequestItem_requestId_sortOrder_idx"
ON "InformationRequestItem"("requestId", "sortOrder");
CREATE INDEX "InformationResponse_candidateId_status_idx"
ON "InformationResponse"("candidateId", "status");
CREATE INDEX "InformationRequestReminder_requestId_sentAt_idx"
ON "InformationRequestReminder"("requestId", "sentAt");
CREATE INDEX "CandidateFile_informationRequestId_informationItemKey_idx"
ON "CandidateFile"("informationRequestId", "informationItemKey");

ALTER TABLE "InformationRequest"
ADD CONSTRAINT "InformationRequest_candidateId_fkey"
FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "InformationRequestItem"
ADD CONSTRAINT "InformationRequestItem_requestId_fkey"
FOREIGN KEY ("requestId") REFERENCES "InformationRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "InformationRequestRevision"
ADD CONSTRAINT "InformationRequestRevision_requestId_fkey"
FOREIGN KEY ("requestId") REFERENCES "InformationRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "InformationResponse"
ADD CONSTRAINT "InformationResponse_requestId_fkey"
FOREIGN KEY ("requestId") REFERENCES "InformationRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "InformationResponse_candidateId_fkey"
FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "InformationRequestReminder"
ADD CONSTRAINT "InformationRequestReminder_requestId_fkey"
FOREIGN KEY ("requestId") REFERENCES "InformationRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CandidateFile"
ADD CONSTRAINT "CandidateFile_informationRequestId_fkey"
FOREIGN KEY ("informationRequestId") REFERENCES "InformationRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
