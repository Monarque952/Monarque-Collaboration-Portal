import assert from "node:assert/strict";
import test from "node:test";
import { OperationsService } from "../dist/operations/operations.service.js";

test("operations inventory returns failed Drive uploads", async () => {
  const prisma = {
    candidateFile: {
      findMany: async ({ where }) => {
        assert.deepEqual(where, { status: "UPLOAD_FAILED" });
        return [
          { id: "file-1", candidateId: "candidate-1", status: "UPLOAD_FAILED" },
        ];
      },
    },
  };
  const service = new OperationsService(prisma);
  const result = await service.listFailedUploads();
  assert.equal(result[0].id, "file-1");
});

test("operations clean only expired access records", async () => {
  const calls = [];
  const prisma = {
    candidateAccessCode: {
      deleteMany: async ({ where }) => calls.push(["codes", where]),
    },
    candidateSession: {
      deleteMany: async ({ where }) => calls.push(["sessions", where]),
    },
  };
  const service = new OperationsService(prisma);
  const now = new Date("2026-12-25T00:00:00.000Z");

  await service.cleanExpiredAccessRecords(now);

  assert.equal(calls.length, 2);
  assert.equal(calls[0][1].expiresAt.lt.toISOString(), now.toISOString());
  assert.equal(calls[1][1].expiresAt.lt.toISOString(), now.toISOString());
});

test("retention inventory does not delete candidates", async () => {
  const prisma = {
    candidate: {
      findMany: async ({ where }) => {
        assert.equal(where.status.in.includes("ARCHIVED"), true);
        return [{ id: "candidate-1", status: "ARCHIVED" }];
      },
    },
  };
  const service = new OperationsService(prisma);
  const result = await service.listRetentionCandidates(
    new Date("2026-12-25T00:00:00.000Z"),
  );
  assert.equal(result[0].id, "candidate-1");
});
