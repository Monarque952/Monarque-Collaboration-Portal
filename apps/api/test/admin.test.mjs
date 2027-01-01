import assert from "node:assert/strict";
import test from "node:test";
import { AdminService } from "../dist/admin/admin.service.js";

test("admin list returns private candidate records with filters", async () => {
  const prisma = {
    candidate: {
      findMany: async ({ where }) => {
        assert.deepEqual(where, {
          status: "IN_REVIEW",
          city: "Kolwezi",
          applications: { some: { primaryDomain: "Développement logiciel" } },
        });
        return [{ reference: "MC-2026-ADMIN1", email: "private@example.com" }];
      },
    },
  };
  const service = new AdminService(prisma);

  const result = await service.list({
    status: "IN_REVIEW",
    city: "Kolwezi",
    primaryDomain: "Développement logiciel",
  });

  assert.equal(result[0].email, "private@example.com");
});

test("only the decision maker can change a final candidate status", async () => {
  const tx = {
    candidate: {
      findUnique: async () => ({ id: "candidate-1", status: "IN_REVIEW" }),
    },
    candidateStatusHistory: { findUnique: async () => null },
  };
  const prisma = {
    $transaction: async (operation) => operation(tx),
  };
  const service = new AdminService(prisma);

  await assert.rejects(
    service.updateStatus(
      "MC-2026-ADMIN1",
      "NOT_SELECTED",
      "reviewer@example.com",
      "REVIEWER",
      "Motif documenté",
    ),
    /décideur final/i,
  );
});

test("admin status changes create an immutable history and audit event", async () => {
  const writes = [];
  let status = "IN_REVIEW";
  const tx = {
    candidate: {
      findUnique: async ({ where }) =>
        where.id
          ? { reference: "MC-2026-ADMIN1", status, updatedAt: new Date() }
          : { id: "candidate-1", reference: "MC-2026-ADMIN1", status },
      updateMany: async ({ data }) => {
        writes.push(["candidate", data]);
        status = data.status;
        return { count: 1 };
      },
    },
    candidateStatusHistory: {
      findUnique: async () => null,
      create: async ({ data }) => {
        writes.push(["history", data]);
        return { id: "history-1", createdAt: new Date(), ...data };
      },
    },
    auditEvent: {
      create: async ({ data }) => {
        writes.push(["audit", data]);
        return { id: "audit-1", ...data };
      },
    },
  };
  const prisma = {
    $transaction: async (operation) => operation(tx),
  };
  const service = new AdminService(prisma);

  const result = await service.updateStatus(
    "MC-2026-ADMIN1",
    "SHORTLISTED",
    "amenokizele@example.com",
    "DECISION_MAKER",
    "Profil à approfondir",
  );

  assert.equal(result.status, "SHORTLISTED");
  assert.equal(writes[0][0], "candidate");
  assert.equal(writes[1][0], "history");
  assert.equal(writes[1][1].fromStatus, "IN_REVIEW");
  assert.equal(writes[1][1].changedByRole, "DECISION_MAKER");
  assert.equal(writes[1][1].ruleVersion, "phase-1.v1");
  assert.equal(writes[2][0], "audit");
});
