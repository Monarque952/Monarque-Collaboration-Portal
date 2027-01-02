import assert from "node:assert/strict";
import test from "node:test";
import { NotificationOutboxService } from "../dist/notifications/notification-outbox.service.js";
import { NotificationTemplatesService } from "../dist/notifications/notification-templates.service.js";

function createPrisma({ existingJob = null, jobs = [] } = {}) {
  const records = [];
  return {
    records,
    notificationJob: {
      findUnique: async () => existingJob,
      create: async ({ data }) => {
        const job = {
          id: "job-1",
          status: "PENDING",
          attemptCount: 0,
          maxAttempts: 5,
          nextAttemptAt: new Date("2027-01-03T10:00:00.000Z"),
          ...data,
        };
        records.push(["job-create", job]);
        return job;
      },
      findMany: async () => jobs,
      updateMany: async ({ where, data }) => {
        records.push(["job-claim", where, data]);
        return { count: 1 };
      },
      update: async ({ data }) => {
        records.push(["job-update", data]);
        return { id: "job-1", ...data };
      },
    },
    notificationAttempt: {
      create: async ({ data }) => {
        records.push(["attempt-create", data]);
        return { id: "attempt-1", ...data };
      },
      update: async ({ data }) => records.push(["attempt-update", data]),
    },
    communicationDelivery: {
      update: async ({ data }) => records.push(["delivery-update", data]),
    },
    informationRequestReminder: {
      update: async ({ data }) => records.push(["reminder-update", data]),
    },
    auditEvent: {
      create: async ({ data }) => records.push(["audit", data]),
    },
  };
}

test("enqueue creates one durable job for an idempotency key", async () => {
  const prisma = createPrisma();
  const service = new NotificationOutboxService(
    prisma,
    {},
    new NotificationTemplatesService(),
  );

  const first = await service.enqueue({
    idempotencyKey: "message:message-1",
    eventType: "CANDIDATE_MESSAGE_CREATED",
    candidateId: "candidate-1",
    recipient: "candidate@example.com",
    templateKey: "official-message",
    templateVersion: 1,
    payload: { subject: "Suivi", body: "Bonjour" },
  });

  assert.equal(first.id, "job-1");
  assert.equal(
    prisma.records.filter(([kind]) => kind === "job-create").length,
    1,
  );
  assert.equal(first.status, "PENDING");
});

test("enqueue returns the existing job without creating a duplicate", async () => {
  const existing = {
    id: "job-existing",
    status: "SENT",
    idempotencyKey: "message:message-1",
  };
  const prisma = createPrisma({ existingJob: existing });
  const service = new NotificationOutboxService(
    prisma,
    {},
    new NotificationTemplatesService(),
  );

  const result = await service.enqueue({
    idempotencyKey: "message:message-1",
    eventType: "CANDIDATE_MESSAGE_CREATED",
    recipient: "candidate@example.com",
    templateKey: "official-message",
    payload: { subject: "Suivi", body: "Bonjour" },
  });

  assert.equal(result, existing);
  assert.equal(prisma.records.length, 0);
});

test("worker sends a claimed job and records a successful attempt", async () => {
  const job = {
    id: "job-1",
    status: "PENDING",
    attemptCount: 0,
    maxAttempts: 5,
    nextAttemptAt: new Date("2027-01-03T10:00:00.000Z"),
    recipient: "candidate@example.com",
    templateKey: "official-message",
    templateVersion: 1,
    candidateId: "candidate-1",
    payload: {
      subject: "Suivi",
      body: "Bonjour",
      deliveryId: "delivery-1",
      candidateReference: "MC-2027-001",
    },
  };
  const prisma = createPrisma({ jobs: [job] });
  const sent = [];
  const service = new NotificationOutboxService(
    prisma,
    {
      sendNotification: async (message) => sent.push(message),
    },
    new NotificationTemplatesService(),
  );

  const result = await service.processDue(10);

  assert.equal(result.sent, 1);
  assert.deepEqual(sent, [
    {
      recipient: "candidate@example.com",
      subject: "Suivi",
      body: "Référence : MC-2027-001\nBonjour\nVous pouvez retrouver ce message dans votre espace candidat.",
    },
  ]);
  assert.equal(
    prisma.records.find(([kind]) => kind === "attempt-update")[1].status,
    "SENT",
  );
  assert.equal(
    prisma.records.find(([kind]) => kind === "delivery-update")[1].status,
    "SENT",
  );
  assert.equal(
    prisma.records.find(([kind]) => kind === "audit")[1].eventType,
    "NOTIFICATION_SENT",
  );
});

test("worker schedules a bounded retry and eventually marks a job dead", async () => {
  const job = {
    id: "job-1",
    status: "PENDING",
    attemptCount: 4,
    maxAttempts: 5,
    nextAttemptAt: new Date("2027-01-03T10:00:00.000Z"),
    recipient: "candidate@example.com",
    templateKey: "official-message",
    templateVersion: 1,
    candidateId: "candidate-1",
    payload: {
      subject: "Suivi",
      body: "Bonjour",
      deliveryId: "delivery-1",
      candidateReference: "MC-2027-001",
    },
  };
  const prisma = createPrisma({ jobs: [job] });
  const service = new NotificationOutboxService(
    prisma,
    {
      sendNotification: async () => {
        throw new Error("SMTP unavailable");
      },
    },
    new NotificationTemplatesService(),
  );

  const result = await service.processDue(10);

  assert.equal(result.failed, 1);
  const update = prisma.records.find(([kind]) => kind === "job-update")[1];
  assert.equal(update.status, "DEAD");
  assert.match(update.lastErrorMessage, /SMTP unavailable/);
  assert.equal(
    prisma.records.find(([kind]) => kind === "delivery-update")[1].status,
    "FAILED",
  );
});

test("conditional claims prevent two workers from sending the same job", async () => {
  const job = {
    id: "job-concurrent",
    status: "PENDING",
    attemptCount: 0,
    maxAttempts: 5,
    nextAttemptAt: new Date("2027-01-03T10:00:00.000Z"),
    recipient: "candidate@example.com",
    templateKey: "official-message",
    templateVersion: 1,
    payload: {
      subject: "Suivi",
      body: "Bonjour",
      candidateReference: "MC-2027-001",
    },
  };
  const prisma = createPrisma({ jobs: [job] });
  let claimCount = 0;
  prisma.notificationJob.updateMany = async ({ where, data }) => {
    if (where.status === "PENDING" && where.id === job.id) {
      claimCount += 1;
      prisma.records.push(["job-claim", where, data]);
      return { count: claimCount === 1 ? 1 : 0 };
    }
    return { count: 0 };
  };
  const sent = [];
  const service = new NotificationOutboxService(
    prisma,
    {
      sendNotification: async (message) => sent.push(message),
    },
    new NotificationTemplatesService(),
  );

  const results = await Promise.all([
    service.processDue(),
    service.processDue(),
  ]);

  assert.equal(sent.length, 1);
  assert.equal(results[0].sent + results[1].sent, 1);
});
