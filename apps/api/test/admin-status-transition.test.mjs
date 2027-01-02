import assert from "node:assert/strict";
import test from "node:test";
import { AdminService } from "../dist/admin/admin.service.js";

function makePrisma({
  status = "IN_REVIEW",
  existingHistory = null,
  updateCount = 1,
  transactionError = null,
} = {}) {
  const writes = [];
  let currentStatus = status;
  const historyRecord = existingHistory;
  const tx = {
    candidate: {
      findUnique: async ({ where }) => {
        if (where.id)
          return {
            id: "candidate-1",
            reference: "MC-2027-001",
            email: "candidate@example.com",
            status: currentStatus,
            updatedAt: new Date(),
          };
        return {
          id: "candidate-1",
          reference: "MC-2027-001",
          email: "candidate@example.com",
          status: currentStatus,
          updatedAt: new Date(),
        };
      },
      update: async ({ data }) => {
        writes.push(["candidate.update", data]);
        return {
          reference: "MC-2027-001",
          status: data.status,
          updatedAt: new Date(),
        };
      },
      updateMany: async ({ data }) => {
        writes.push(["candidate.updateMany", data]);
        if (updateCount === 1) currentStatus = data.status;
        return { count: updateCount };
      },
    },
    candidateStatusHistory: {
      findUnique: async () => historyRecord,
      create: async ({ data }) => {
        writes.push(["history", data]);
        return { id: "history-1", ...data, createdAt: new Date() };
      },
    },
    auditEvent: {
      create: async ({ data }) => {
        writes.push(["audit", data]);
        return { id: "audit-1", ...data };
      },
    },
  };
  return {
    writes,
    candidate: tx.candidate,
    candidateStatusHistory: tx.candidateStatusHistory,
    auditEvent: tx.auditEvent,
    $transaction: async (operation, options) => {
      assert.equal(options?.isolationLevel, "Serializable");
      if (transactionError) throw transactionError;
      if (typeof operation === "function") return operation(tx);
      return Promise.all(operation);
    },
  };
}

test("rejects a forbidden status jump before writing anything", async () => {
  const prisma = makePrisma();
  const service = new AdminService(prisma);

  await assert.rejects(
    service.updateStatus(
      "MC-2027-001",
      "COLLABORATION_PROPOSED",
      "decision-maker",
      "DECISION_MAKER",
      "Proposition",
    ),
    /transition|interdit/i,
  );
  assert.deepEqual(prisma.writes, []);
});

test("requires a reason before requesting candidate information", async () => {
  const prisma = makePrisma();
  const service = new AdminService(prisma);

  await assert.rejects(
    service.updateStatus(
      "MC-2027-001",
      "INFORMATION_REQUESTED",
      "reviewer",
      "REVIEWER",
    ),
    /motif/i,
  );
  assert.deepEqual(prisma.writes, []);
});

test("rejects an oversized idempotency key before opening a transition", async () => {
  const prisma = makePrisma();
  const service = new AdminService(prisma);

  await assert.rejects(
    service.updateStatus(
      "MC-2027-001",
      "SHORTLISTED",
      "reviewer",
      "REVIEWER",
      "Profil à approfondir",
      "x".repeat(201),
    ),
    /clé d.idempotence.*200|200.*clé d.idempotence/i,
  );
  assert.deepEqual(prisma.writes, []);
});

test("writes the rule version, role and idempotency key with a transition", async () => {
  const prisma = makePrisma();
  const service = new AdminService(prisma);

  const result = await service.updateStatus(
    "MC-2027-001",
    "SHORTLISTED",
    "reviewer",
    "REVIEWER",
    "Profil à approfondir",
    "transition-001",
  );

  assert.equal(result.status, "SHORTLISTED");
  assert.equal(prisma.writes[0][0], "candidate.updateMany");
  assert.equal(prisma.writes[1][0], "history");
  assert.equal(prisma.writes[1][1].changedByRole, "REVIEWER");
  assert.equal(prisma.writes[1][1].ruleVersion, "phase-1.v1");
  assert.equal(prisma.writes[1][1].idempotencyKey, "transition-001");
  assert.equal(prisma.writes[2][1].metadata.ruleVersion, "phase-1.v1");
});

test("queues a candidate notification only for a notifiable status", async () => {
  const prisma = makePrisma();
  const queued = [];
  const service = new AdminService(
    prisma,
    {},
    {
      enqueue: async (job) => {
        queued.push(job);
        return { id: "job-1" };
      },
    },
  );

  await service.updateStatus(
    "MC-2027-001",
    "SHORTLISTED",
    "reviewer",
    "REVIEWER",
    "Profil à approfondir",
  );

  assert.equal(queued.length, 1);
  assert.equal(queued[0].eventType, "CANDIDATE_STATUS_CHANGED");
  assert.equal(queued[0].templateKey, "candidate-status");
  assert.match(queued[0].idempotencyKey, /^status:history-1$/);
});

test("rejects a concurrent update when the candidate status changed", async () => {
  const prisma = makePrisma({ updateCount: 0 });
  const service = new AdminService(prisma);

  await assert.rejects(
    service.updateStatus(
      "MC-2027-001",
      "SHORTLISTED",
      "reviewer",
      "REVIEWER",
      "Profil à approfondir",
    ),
    /modifié|concurr/i,
  );
  assert.deepEqual(prisma.writes, [
    ["candidate.updateMany", { status: "SHORTLISTED" }],
  ]);
});

test("maps a PostgreSQL serialization failure to a conflict response", async () => {
  const prisma = makePrisma({ transactionError: { code: "P2034" } });
  const service = new AdminService(prisma);

  await assert.rejects(
    service.updateStatus(
      "MC-2027-001",
      "SHORTLISTED",
      "reviewer",
      "REVIEWER",
      "Profil à approfondir",
    ),
    /modifiée.*autre opération|rechargez/i,
  );
});

test("replays a committed idempotent transition after a unique-key race", async () => {
  const prisma = makePrisma({
    transactionError: { code: "P2002" },
    existingHistory: {
      id: "history-1",
      candidateId: "candidate-1",
      toStatus: "SHORTLISTED",
      createdAt: new Date("2027-01-01T10:00:00.000Z"),
    },
  });
  const service = new AdminService(prisma);

  const result = await service.updateStatus(
    "MC-2027-001",
    "SHORTLISTED",
    "reviewer",
    "REVIEWER",
    "Profil à approfondir",
    "transition-001",
  );

  assert.equal(result.idempotent, true);
  assert.equal(result.transitionId, "history-1");
});

test("returns the original result for a repeated idempotency key", async () => {
  const prisma = makePrisma({
    existingHistory: {
      id: "history-1",
      candidateId: "candidate-1",
      fromStatus: "IN_REVIEW",
      toStatus: "SHORTLISTED",
      createdAt: new Date("2027-01-01T10:00:00.000Z"),
    },
  });
  const service = new AdminService(prisma);

  const result = await service.updateStatus(
    "MC-2027-001",
    "SHORTLISTED",
    "reviewer",
    "REVIEWER",
    "Profil à approfondir",
    "transition-001",
  );

  assert.deepEqual(result, {
    reference: "MC-2027-001",
    status: "SHORTLISTED",
    updatedAt: new Date("2027-01-01T10:00:00.000Z"),
    transitionId: "history-1",
    idempotent: true,
  });
  assert.deepEqual(prisma.writes, []);
});

test("exposes only the transitions allowed from the current status", async () => {
  const prisma = makePrisma();
  const service = new AdminService(prisma);

  const result = await service.getStatusOptions("MC-2027-001");

  assert.equal(result.currentStatus, "IN_REVIEW");
  assert.equal(result.ruleVersion, "phase-1.v1");
  assert.deepEqual(
    result.options.map((option) => option.to),
    [
      "INFORMATION_REQUESTED",
      "SHORTLISTED",
      "TO_RECONTACT",
      "NOT_SELECTED",
      "WITHDRAWN",
      "ARCHIVED",
    ],
  );
});
