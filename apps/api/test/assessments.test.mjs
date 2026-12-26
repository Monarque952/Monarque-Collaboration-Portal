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
    assessmentInvitation: {
      findFirst: async () => ({ id: "inv-1", candidateId: "candidate-1" }),
      update: async ({ data }) => data,
    },
    assessmentSubmission: {
      create: async ({ data }) => {
        writes.push(data);
        return data;
      },
    },
    auditEvent: { create: async ({ data }) => data },
    $transaction: async (operations) => Promise.all(operations),
  };
  const service = new AssessmentsService(prisma);
  await service.submit("candidate-1", "MC-2026-ASSESS1", "inv-1", {
    content: "Réponse",
    aiDeclaration: { tool: "Assistant", verification: "Vérifiée" },
  });
  assert.equal(writes[0].invitationId, "inv-1");
  assert.equal(writes[0].aiDeclaration.tool, "Assistant");
});

test("admin can create an assessment template and invite a candidate", async () => {
  const writes = [];
  const prisma = {
    assessmentTemplate: {
      create: async ({ data }) => {
        writes.push(["template", data]);
        return { id: "template-1", ...data };
      },
    },
    candidate: { findUnique: async () => ({ id: "candidate-1" }) },
    assessmentInvitation: {
      create: async ({ data }) => {
        writes.push(["invitation", data]);
        return data;
      },
    },
  };
  const service = new AssessmentsService(prisma);
  await service.createTemplate({
    name: "Développement",
    domain: "Développement logiciel",
    instructions: "Consignes",
    exercises: [{ title: "API", instructions: "Construire", mode: "NO_AI" }],
  });
  const invitation = await service.invite(
    "MC-2026-ASSESS1",
    "template-1",
    new Date("2027-01-10T00:00:00.000Z"),
  );
  assert.equal(writes[0][0], "template");
  assert.equal(invitation.candidateId, "candidate-1");
  assert.equal(invitation.status, "PENDING");
});

test("assessment observations remain private", async () => {
  let created;
  const prisma = {
    assessmentInvitation: { findUnique: async () => ({ id: "inv-1" }) },
    assessmentObservation: {
      create: async ({ data }) => {
        created = data;
        return data;
      },
    },
  };
  const service = new AssessmentsService(prisma);
  await service.addObservation("inv-1", "reviewer", "Bonne analyse", 8);
  assert.equal(created.invitationId, "inv-1");
  assert.equal(created.score, 8);
});
