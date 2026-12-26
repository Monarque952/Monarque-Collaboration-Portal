ALTER TABLE "Candidate" ADD COLUMN "profileType" TEXT NOT NULL DEFAULT 'PERSON';

ALTER TABLE "Application" ADD COLUMN "collaborationMode" TEXT;
ALTER TABLE "Application" ADD COLUMN "proposalTitle" TEXT;
