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

test("access-code verification is scoped to the candidate reference", async () => {
  const queries = [];
  const prisma = {
    candidate: {
      findFirst: async (query) => {
        queries.push(query);
        return null;
      },
    },
  };
  const config = {
    get: (key) => (key === "ACCESS_CODE_PEPPER" ? "test-pepper" : undefined),
  };
  const email = { sendAccessCode: async () => {} };
  const access = new CandidateAccessService(prisma, config, email);

  await assert.rejects(
    access.verifyCode("MC-2026-REFERENCE", " TEST@EXAMPLE.COM ", "123456"),
    /Code invalide ou expiré/,
  );

  assert.deepEqual(queries[0].where, {
    reference: "MC-2026-REFERENCE",
    email: "test@example.com",
  });
});

test("access-code requests audit the candidate access attempt", async () => {
  const audits = [];
  const prisma = {
    candidate: {
      findFirst: async () => ({
        id: "candidate-1",
        reference: "MC-2026-ACCESS1",
        email: "candidate@example.com",
      }),
    },
    candidateAccessCode: {
      create: async () => ({ id: "code-1" }),
    },
    auditEvent: {
      create: async ({ data }) => audits.push(data),
    },
  };
  const config = {
    get: (key) => (key === "ACCESS_CODE_PEPPER" ? "test-pepper" : undefined),
  };
  const email = { sendAccessCode: async () => {} };
  const access = new CandidateAccessService(prisma, config, email);

  await access.requestCode("MC-2026-ACCESS1", "candidate@example.com");

  assert.equal(audits[0].candidateId, "candidate-1");
  assert.equal(audits[0].eventType, "CANDIDATE_ACCESS_CODE_REQUESTED");
});

test("SMTP failure does not turn an access-code request into a server error", async () => {
  const audits = [];
  const prisma = {
    candidate: {
      findFirst: async () => ({
        id: "candidate-1",
        reference: "MC-2026-ACCESS1",
        email: "candidate@example.com",
      }),
    },
    candidateAccessCode: { create: async () => ({ id: "code-1" }) },
    auditEvent: { create: async ({ data }) => audits.push(data) },
  };
  const config = {
    get: (key) => (key === "ACCESS_CODE_PEPPER" ? "test-pepper" : undefined),
  };
  const email = {
    sendAccessCode: async () => {
      throw new Error("SMTP unavailable");
    },
  };
  const access = new CandidateAccessService(prisma, config, email);

  const result = await access.requestCode(
    "MC-2026-ACCESS1",
    "candidate@example.com",
  );

  assert.deepEqual(result, { accepted: true });
  assert.equal(
    audits.find(
      (audit) => audit.eventType === "CANDIDATE_ACCESS_CODE_DELIVERY_FAILED",
    ).eventType,
    "CANDIDATE_ACCESS_CODE_DELIVERY_FAILED",
  );
});
