import assert from "node:assert/strict";
import test from "node:test";
import { InformationRequestsService } from "../dist/information-requests/information-requests.service.js";

function makePrisma() {
  const candidate = {
    id: "candidate-1",
    reference: "MC-2027-001",
    email: "candidate@example.com",
  };
  const requests = new Map();
  const responses = new Map();
  const files = new Map([
    [
      "file-1",
      {
        id: "file-1",
        candidateId: candidate.id,
        informationRequestId: "request-1",
        informationItemKey: "supporting-document",
        mimeType: "application/pdf",
        sizeBytes: 500_000,
        status: "AVAILABLE",
      },
    ],
  ]);
  const audits = [];
  const reminders = [];
  let id = 1;
  const nextId = (prefix) => `${prefix}-${id++}`;
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const tx = {
    candidate: {
      findUnique: async ({ where }) =>
        where.reference === candidate.reference || where.id === candidate.id
          ? clone(candidate)
          : null,
    },
    candidateFile: {
      findMany: async ({ where }) =>
        [...files.values()].filter(
          (file) =>
            file.candidateId === where.candidateId &&
            file.informationRequestId === where.informationRequestId &&
            file.status === where.status,
        ),
    },
    informationRequest: {
      create: async ({ data, include }) => {
        const request = {
          id: "request-1",
          ...data,
          status: data.status ?? "OPEN",
          version: data.version ?? 1,
          items: data.items?.create?.map((item) => ({
            id: nextId("item"),
            ...item,
          })),
          responses: [],
          reminders: [],
        };
        requests.set(request.id, request);
        return include ? clone(request) : clone(request);
      },
      findFirst: async ({ where, include }) => {
        const request = [...requests.values()].find(
          (item) =>
            item.id === where.id && item.candidateId === where.candidateId,
        );
        return request ? clone(request) : null;
      },
      findUnique: async ({ where, include }) => {
        const request = requests.get(where.id);
        return request ? clone(request) : null;
      },
      update: async ({ where, data }) => {
        const request = requests.get(where.id);
        Object.assign(request, data);
        return clone(request);
      },
      findMany: async ({ where }) =>
        [...requests.values()].filter(
          (item) => item.candidateId === where.candidateId,
        ),
    },
    informationRequestRevision: {
      create: async ({ data }) => data,
    },
    informationResponse: {
      findFirst: async ({ where }) =>
        [...responses.values()].find(
          (response) =>
            response.requestId === where.requestId &&
            response.candidateId === where.candidateId &&
            response.status === where.status,
        ) ?? null,
      findMany: async ({ where }) =>
        [...responses.values()].filter(
          (response) => response.requestId === where.requestId,
        ),
      create: async ({ data }) => {
        const response = { id: nextId("response"), ...data };
        responses.set(response.id, response);
        return clone(response);
      },
      update: async ({ where, data }) => {
        const response = responses.get(where.id);
        Object.assign(response, data);
        return clone(response);
      },
    },
    informationRequestReminder: {
      create: async ({ data }) => {
        const reminder = { id: nextId("reminder"), ...data };
        reminders.push(reminder);
        return clone(reminder);
      },
      update: async ({ where, data }) => {
        const reminder = reminders.find((item) => item.id === where.id);
        Object.assign(reminder, data);
        return clone(reminder);
      },
    },
    auditEvent: {
      create: async ({ data }) => {
        audits.push(data);
        return data;
      },
    },
    $transaction: async (operation) => {
      if (typeof operation === "function") return operation(tx);
      return Promise.all(operation);
    },
  };
  return { prisma: tx, requests, responses, audits, reminders };
}

function requestInput() {
  return {
    title: "Précisions nécessaires",
    explanation: "Nous avons besoin d’un contexte complémentaire.",
    candidateMessage: "Merci de compléter ces éléments.",
    dueAt: new Date(Date.now() + 86_400_000).toISOString(),
    items: [
      {
        key: "context",
        label: "Contexte",
        inputType: "LONG_TEXT",
        required: true,
      },
      {
        key: "supporting-document",
        label: "Document",
        inputType: "FILE",
        required: true,
        fileCategory: "CERTIFICATE",
        acceptedMimeTypes: ["application/pdf"],
        maxSizeBytes: 2_000_000,
      },
    ],
  };
}

test("creates a structured request and an immutable request revision", async () => {
  const state = makePrisma();
  const queued = [];
  const service = new InformationRequestsService(state.prisma, {
    enqueue: async (input) => {
      queued.push(input);
      return { id: "job-1" };
    },
  });

  const result = await service.createForAdmin(
    "MC-2027-001",
    requestInput(),
    "reviewer",
  );

  assert.equal(result.status, "OPEN");
  assert.equal(result.items.length, 2);
  assert.equal(state.audits[0].eventType, "INFORMATION_REQUEST_CREATED");
  assert.equal(
    queued[0].idempotencyKey,
    "information-request:request-1:created",
  );
});

test("saves a draft, submits it once, and rejects a duplicate submission", async () => {
  const state = makePrisma();
  const service = new InformationRequestsService(state.prisma, {
    enqueue: async () => ({ id: "job-1" }),
  });
  await service.createForAdmin("MC-2027-001", requestInput(), "reviewer");

  const draft = await service.saveDraft(
    "candidate-1",
    "MC-2027-001",
    "request-1",
    {
      answers: { context: "Un contexte" },
      fileIds: {},
    },
  );
  assert.equal(draft.status, "DRAFT");

  const submitted = await service.submitResponse(
    "candidate-1",
    "MC-2027-001",
    "request-1",
    {
      answers: { context: "Un contexte" },
      fileIds: { "supporting-document": ["file-1"] },
    },
  );
  assert.equal(submitted.status, "SUBMITTED");
  await assert.rejects(
    service.submitResponse("candidate-1", "MC-2027-001", "request-1", {
      answers: { context: "Autre réponse" },
      fileIds: { "supporting-document": ["file-1"] },
    }),
    /déjà|soumise/i,
  );
});

test("expires an overdue request and prevents a response", async () => {
  const state = makePrisma();
  const service = new InformationRequestsService(state.prisma, {
    enqueue: async () => ({ id: "job-1" }),
  });
  const input = requestInput();
  await service.createForAdmin("MC-2027-001", input, "reviewer");
  state.requests.get("request-1").dueAt = new Date(Date.now() - 1_000);

  await assert.rejects(
    service.submitResponse("candidate-1", "MC-2027-001", "request-1", {
      answers: { context: "Un contexte" },
      fileIds: { "supporting-document": ["file-1"] },
    }),
    /expirée|échéance/i,
  );
});

test("refuses a candidate request that belongs to another candidate", async () => {
  const state = makePrisma();
  const service = new InformationRequestsService(state.prisma, {
    enqueue: async () => ({ id: "job-1" }),
  });
  await service.createForAdmin("MC-2027-001", requestInput(), "reviewer");

  await assert.rejects(
    service.getForCandidate("candidate-2", "MC-2027-001", "request-1"),
    /introuvable|accès/i,
  );
});

test("queues a reminder and leaves its delivery pending for the worker", async () => {
  const state = makePrisma();
  const queued = [];
  const service = new InformationRequestsService(state.prisma, {
    enqueue: async (input) => {
      queued.push(input);
      return { id: "job-1" };
    },
  });
  await service.createForAdmin("MC-2027-001", requestInput(), "reviewer");

  const reminder = await service.remindForAdmin(
    "MC-2027-001",
    "request-1",
    "reviewer",
    "Merci de compléter votre réponse.",
  );

  assert.equal(reminder.status, "PENDING");
  const reminderJob = queued.find(
    (job) => job.templateKey === "information-reminder",
  );
  assert.match(
    reminderJob.idempotencyKey,
    /^information-request:request-1:reminder:reminder-/,
  );
  assert.equal(state.reminders[0].status, "PENDING");
});
