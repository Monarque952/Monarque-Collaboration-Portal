import assert from "node:assert/strict";
import test from "node:test";
import { CommunicationsService } from "../dist/communications/communications.service.js";

function createPrisma() {
  const records = [];
  return {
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
}

test("official candidate message is persisted and delivery is marked sent", async () => {
  const prisma = createPrisma();
  const email = { sendMessage: async () => {} };
  const service = new CommunicationsService(prisma, email);

  const result = await service.sendOfficialMessage(
    "MC-2026-COMM1",
    "Suivi",
    "Bonjour candidate",
    "reviewer",
  );

  assert.equal(result.subject, "Suivi");
  assert.equal(prisma.records.at(-1)[0], "audit");
  assert.equal(prisma.records.at(-2)[0], "delivery-update");
  assert.equal(prisma.records.at(-2)[1].status, "SENT");
});

test("candidate messages expose only published official messages", async () => {
  const prisma = createPrisma();
  const service = new CommunicationsService(prisma, {
    sendMessage: async () => {},
  });

  const result = await service.listForCandidate("candidate-1", "MC-2026-COMM1");

  assert.deepEqual(result, [
    { id: "message-1", subject: "Suivi", body: "Bonjour" },
  ]);
});
