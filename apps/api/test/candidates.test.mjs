import assert from "node:assert/strict";
import test from "node:test";
import { CandidatesService } from "../dist/candidates/candidates.service.js";

test("candidate creation stores the public application contract", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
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
    nonSalaryAcknowledged: true,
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

test("candidate creation preserves a targeted application type and referral data", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-TARGET123",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "Amina",
    lastName: "Target",
    email: "amina.target@example.com",
    applicationType: "TARGETED",
    nonSalaryAcknowledged: true,
    primaryDomain: "Qualité et tests",
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    referralName: "Membre référent",
    referralEmail: "referrer@example.com",
    consents: [{ kind: "PROCESSING", version: "v1" }],
  });

  assert.equal(createdData.applications.create.type, "TARGETED");
  assert.equal(createdData.applications.create.referralName, "Membre référent");
  assert.equal(
    createdData.applications.create.referralEmail,
    "referrer@example.com",
  );
});

test("candidate creation rejects a duplicate active email", async () => {
  const prisma = {
    candidate: {
      findFirst: async () => ({ id: "existing-candidate" }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Duplicate",
      email: " AMINA.DUPLICATE@EXAMPLE.COM ",
      primaryDomain: "Développement logiciel",
      nonSalaryAcknowledged: true,
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: [{ kind: "PROCESSING", version: "v1" }],
    }),
    /candidature existe déjà/i,
  );
});

test("candidate creation sends a receipt when an email sender is configured", async () => {
  const messages = [];
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        reference: "MC-2026-RECEIPT1",
        status: "RECEIVED",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
      }),
    },
  };
  const email = {
    sendApplicationReceived: async (message) => messages.push(message),
  };
  const service = new CandidatesService(prisma, email);

  await service.create({
    firstName: "Amina",
    lastName: "Receipt",
    email: "receipt@example.com",
    primaryDomain: "Produit",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: [{ kind: "PROCESSING", version: "v1" }],
  });

  assert.deepEqual(messages, [
    {
      recipient: "receipt@example.com",
      candidateReference: "MC-2026-RECEIPT1",
      receivedAt: new Date("2026-12-25T00:00:00.000Z"),
    },
  ]);
});

test("candidate creation rejects an unacknowledged non-salary model", async () => {
  const prisma = {
    candidate: {
      findFirst: async () => null,
      findUnique: async () => null,
      create: async () => ({
        reference: "MC-2026-UNACK1",
        status: "RECEIVED",
        createdAt: new Date(),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Unacknowledged",
      email: "unacknowledged@example.com",
      primaryDomain: "Produit",
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: [{ kind: "PROCESSING", version: "v1" }],
    }),
    /modèle non salarié/i,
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
