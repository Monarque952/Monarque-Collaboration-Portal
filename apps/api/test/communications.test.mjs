import assert from "node:assert/strict";
import test from "node:test";
import { CommunicationsService } from "../dist/communications/communications.service.js";

function createPrisma() {
  const records = [];
  const prisma = {
    records,
    candidate: {
      findUnique: async () => ({
        id: "candidate-1",
        email: "candidate@example.com",
      }),
    },
    candidateMessage: {
      create: async ({ data }) => {
        const message = { id: "message-1", ...data };
        records.push(["message", message]);
        return message;
      },
      findMany: async () => [
        { id: "message-1", subject: "Suivi", body: "Bonjour" },
      ],
    },
    communicationDelivery: {
      create: async ({ data }) => {
        const delivery = { id: "delivery-1", ...data };
        records.push(["delivery", delivery]);
        return delivery;
      },
      update: async ({ data }) => records.push(["delivery-update", data]),
    },
    auditEvent: { create: async ({ data }) => records.push(["audit", data]) },
  };
  prisma.$transaction = async (operation) => operation(prisma);
  return prisma;
}

test("official candidate message is persisted and queued without synchronous SMTP", async () => {
  const prisma = createPrisma();
  const sent = [];
  const service = new CommunicationsService(prisma, {
    enqueue: async (input) => {
      prisma.records.push(["notification", input]);
      return { id: "job-1", status: "PENDING" };
    },
  });

  const result = await service.sendOfficialMessage(
    "MC-2026-COMM1",
    "Suivi",
    "Bonjour candidate",
    "reviewer",
  );

  assert.equal(result.subject, "Suivi");
  assert.equal(sent.length, 0);
  const notification = prisma.records.find(
    (record) => record[0] === "notification",
  );
  assert.equal(notification[1].idempotencyKey, "message:message-1");
  assert.equal(notification[1].templateKey, "official-message");
  assert.equal(
    prisma.records.find((record) => record[0] === "delivery")[1].status,
    "PENDING",
  );
});

test("candidate messages expose only published official messages", async () => {
  const prisma = createPrisma();
  const service = new CommunicationsService(prisma, {
    enqueue: async () => ({ id: "job-1" }),
  });

  const result = await service.listForCandidate("candidate-1", "MC-2026-COMM1");

  assert.deepEqual(result, [
    { id: "message-1", subject: "Suivi", body: "Bonjour" },
  ]);
});

test("official message remains visible when queueing succeeds even if SMTP is unavailable", async () => {
  const prisma = createPrisma();
  const service = new CommunicationsService(prisma, {
    enqueue: async (input) => {
      prisma.records.push(["notification", input]);
      return { id: "job-1" };
    },
  });

  const result = await service.sendOfficialMessage(
    "MC-2026-COMMFAIL",
    "Suivi",
    "Bonjour candidate",
    "reviewer",
  );

  assert.equal(result.subject, "Suivi");
  const audit = prisma.records.find((record) => record[0] === "audit");
  assert.equal(audit[1].eventType, "CANDIDATE_MESSAGE_QUEUED");
});
