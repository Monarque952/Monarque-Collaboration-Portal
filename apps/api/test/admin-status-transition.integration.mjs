import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { AdminService } from "../dist/admin/admin.service.js";

const prisma = new PrismaClient();
const reference = `PHASE1-SYNTHETIC-${Date.now()}`;

try {
  await prisma.candidate.create({
    data: {
      reference,
      email: `${reference.toLowerCase()}@example.invalid`,
      firstName: "Phase1",
      lastName: "Synthetic",
      status: "IN_REVIEW",
    },
  });

  const service = new AdminService(prisma, {});
  const first = await service.updateStatus(
    reference,
    "SHORTLISTED",
    "phase1-integration",
    "REVIEWER",
    "Synthetic transition",
    `${reference}-idempotency`,
  );
  const replay = await service.updateStatus(
    reference,
    "SHORTLISTED",
    "phase1-integration",
    "REVIEWER",
    "Synthetic transition",
    `${reference}-idempotency`,
  );
  assert.equal(first.idempotent, false);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.transitionId, first.transitionId);

  const concurrent = await Promise.allSettled([
    service.updateStatus(
      reference,
      "EVALUATION_PENDING",
      "phase1-integration",
      "REVIEWER",
    ),
    service.updateStatus(
      reference,
      "DISCUSSION_REQUESTED",
      "phase1-integration",
      "REVIEWER",
    ),
  ]);
  assert.equal(
    concurrent.filter((result) => result.status === "fulfilled").length,
    1,
  );
  assert.equal(
    concurrent.filter((result) => result.status === "rejected").length,
    1,
  );

  const historyCount = await prisma.candidateStatusHistory.count({
    where: { candidate: { reference } },
  });
  assert.equal(historyCount, 2);
  console.log("phase1 status transition integration: PASS");
} finally {
  await prisma.candidate
    .delete({ where: { reference } })
    .catch(() => undefined);
  await prisma.$disconnect();
}
