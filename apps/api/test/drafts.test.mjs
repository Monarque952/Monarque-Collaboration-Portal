import assert from "node:assert/strict";
import test from "node:test";
import { DraftsService } from "../dist/drafts/drafts.service.js";

test("drafts store data server-side behind an opaque token", async () => {
  let record;
  const prisma = {
    candidateDraft: {
      findUnique: async () => (record ? { id: record.id } : null),
      create: async ({ data }) => {
        record = { id: "draft-1", ...data };
        return record;
      },
      update: async ({ data }) => {
        Object.assign(record, data);
        return record;
      },
      deleteMany: async () => ({ count: 1 }),
    },
  };
  const service = new DraftsService(prisma, { get: () => "test-pepper" });

  const saved = await service.save({ firstName: "Amina" }, true);

  assert.equal(saved.saved, true);
  assert.equal(record.payload.firstName, "Amina");
  assert.notEqual(record.tokenHash, saved.token);
  assert.equal((await service.save({}, false, saved.token)).saved, false);
});

test("drafts can be explicitly cleared without retaining the token", async () => {
  const calls = [];
  const prisma = {
    candidateDraft: {
      deleteMany: async ({ where }) => calls.push(where),
    },
  };
  const service = new DraftsService(prisma, { get: () => "test-pepper" });

  const result = await service.clear("temporary-token");

  assert.deepEqual(result, { cleared: true });
  assert.equal(typeof calls[0].tokenHash, "string");
  assert.notEqual(calls[0].tokenHash, "temporary-token");
});
