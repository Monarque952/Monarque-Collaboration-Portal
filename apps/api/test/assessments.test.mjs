import assert from "node:assert/strict";
import test from "node:test";
import { AssessmentsService } from "../dist/assessments/assessments.service.js";

test("candidate can see only its assessment invitations", async () => {
  const prisma = {
    candidate: { findUnique: async () => ({ id: "candidate-1" }) },
    assessmentInvitation: {
      findMany: async ({ where }) => {
        assert.deepEqual(where, { candidateId: "candidate-1" });
        return [{ id: "inv-1", status: "PENDING", template: { name: "Test" } }];
      },
    },
  };
  const service = new AssessmentsService(prisma);
  const result = await service.listForCandidate(
    "candidate-1",
    "MC-2026-ASSESS1",
  );
  assert.equal(result[0].id, "inv-1");
});

test("assessment submission stores an AI declaration and is scoped to the candidate", async () => {
  const writes = [];
  const prisma = {
    assessmentInvitation: { findFirst: async () => ({ id: "inv-1" }) },
    assessmentSubmission: {
      create: async ({ data }) => {
        writes.push(data);
        return data;
      },
    },
  };
  const service = new AssessmentsService(prisma);
  await service.submit("candidate-1", "MC-2026-ASSESS1", "inv-1", {
    content: "Réponse",
    aiDeclaration: { tool: "Assistant", verification: "Vérifiée" },
  });
  assert.equal(writes[0].invitationId, "inv-1");
  assert.equal(writes[0].aiDeclaration.tool, "Assistant");
});
