import assert from "node:assert/strict";
import test from "node:test";
import { CandidateAccessService } from "../dist/access/candidate-access.service.js";

test("access-code requests do not reveal whether a candidate exists", async () => {
  let emailSent = false;
  const prisma = {
    candidate: { findFirst: async () => null },
  };
  const config = {
    get: (key) => (key === "ACCESS_CODE_PEPPER" ? "test-pepper" : undefined),
  };
  const email = {
    sendAccessCode: async () => {
      emailSent = true;
    },
  };
  const access = new CandidateAccessService(prisma, config, email);

  const result = await access.requestCode(
    "MC-2026-UNKNOWN",
    "unknown@example.com",
  );

  assert.deepEqual(result, { accepted: true });
  assert.equal(emailSent, false);
});
