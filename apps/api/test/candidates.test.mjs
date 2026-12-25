import assert from "node:assert/strict";
import test from "node:test";
import { CandidatesService } from "../dist/candidates/candidates.service.js";

test("candidate creation stores the public application contract", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-TEST1234",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  const result = await service.create({
    firstName: "Amina",
    lastName: "Test",
    email: " AMINA@EXAMPLE.COM ",
    primaryDomain: "Développement logiciel",
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    secondaryDomains: ["Qualité"],
    portfolioUrls: ["https://example.com/portfolio"],
    consents: [{ kind: "PROCESSING", version: "v1" }],
  });

  assert.equal(result.status, "RECEIVED");
  assert.equal(createdData.email, "amina@example.com");
  assert.equal(createdData.applications.create.type, "SPONTANEOUS");
  assert.deepEqual(createdData.applications.create.secondaryDomains, [
    "Qualité",
  ]);
  assert.equal(createdData.consents.create[0].kind, "PROCESSING");
  assert.equal(
    createdData.auditEvents.create.eventType,
    "CANDIDATURE_RECEIVED",
  );
});

test("public status never returns private candidate fields", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => ({
        reference: "MC-2026-ABCDEF12",
        status: "IN_REVIEW",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
        updatedAt: new Date("2026-12-25T00:01:00.000Z"),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  const result = await service.getPublicStatus("MC-2026-ABCDEF12");

  assert.deepEqual(Object.keys(result).sort(), [
    "receivedAt",
    "reference",
    "status",
    "updatedAt",
  ]);
  assert.equal(result.status, "IN_REVIEW");
});
