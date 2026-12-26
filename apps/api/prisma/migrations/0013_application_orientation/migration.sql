ALTER TABLE "Application" ADD COLUMN "targetNeedId" TEXT;
ALTER TABLE "Application" ADD COLUMN "expertiseFamily" TEXT;
ALTER TABLE "Application" ADD COLUMN "secondaryNeedIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
