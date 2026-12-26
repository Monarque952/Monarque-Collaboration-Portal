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
  const prisma = {
    candidate: {
      findUnique: async () => ({ id: "candidate-1", status: "IN_REVIEW" }),
    },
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
  const prisma = {
    candidate: {
      findUnique: async () => ({ id: "candidate-1", status: "IN_REVIEW" }),
      update: async ({ data }) => {
        writes.push(["candidate", data]);
        return { reference: "MC-2026-ADMIN1", status: data.status };
      },
    },
    $transaction: async (operations) => {
      const results = [];
      for (const operation of operations) results.push(await operation);
      return results;
    },
    candidateStatusHistory: {
      create: async ({ data }) => writes.push(["history", data]),
    },
    auditEvent: {
      create: async ({ data }) => writes.push(["audit", data]),
    },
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
  assert.equal(writes[2][0], "audit");
});
