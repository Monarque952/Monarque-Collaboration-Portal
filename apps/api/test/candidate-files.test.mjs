import assert from "node:assert/strict";
import test from "node:test";
import {
  CandidateFilesService,
  normalizeCandidateFileMimeType,
} from "../dist/files/candidate-files.service.js";
import { serializeCandidateFile } from "../dist/files/candidate-file-serialization.js";

test("generic browser MIME types are normalized from the file extension", () => {
  assert.equal(
    normalizeCandidateFileMimeType("cv.pdf", "application/octet-stream"),
    "application/pdf",
  );
  assert.equal(
    normalizeCandidateFileMimeType("cv.docx", "binary/octet-stream"),
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  );
});

test("allowed file extensions canonicalize non-standard browser MIME types", () => {
  assert.equal(
    normalizeCandidateFileMimeType("cv.pdf", "application/x-pdf"),
    "application/pdf",
  );
  assert.equal(
    normalizeCandidateFileMimeType("portfolio.png", "image/x-png"),
    "image/png",
  );
});

test("candidate file sizes are JSON-safe after Prisma BigInt reads", () => {
  const serialized = serializeCandidateFile({
    id: "file-1",
    sizeBytes: 329n,
  });

  assert.deepEqual(serialized, { id: "file-1", sizeBytes: 329 });
  assert.doesNotThrow(() => JSON.stringify(serialized));
});

function createPrisma({ driveAvailable = true } = {}) {
  const records = [];
  const audits = [];
  return {
    records,
    audits,
    candidate: {
      findFirst: async () => ({ id: "candidate-1" }),
    },
    candidateFile: {
      create: async ({ data, select }) => {
        const record = {
          id: "file-1",
          ...data,
          createdAt: new Date("2026-12-25T00:00:00.000Z"),
        };
        records.push(record);
        return select
          ? Object.fromEntries(
              Object.keys(select).map((key) => [key, record[key]]),
            )
          : record;
      },
      update: async ({ where, data }) => {
        const record = records.find((item) => item.id === where.id);
        Object.assign(record, data);
        return record;
      },
      findUniqueOrThrow: async ({ where, select }) => {
        const record = records.find((item) => item.id === where.id);
        return Object.fromEntries(
          Object.keys(select).map((key) => [key, record[key]]),
        );
      },
    },
    auditEvent: {
      create: async ({ data }) => audits.push(data),
    },
    driveAvailable,
  };
}

test("file upload records an available Drive-backed file", async () => {
  const prisma = createPrisma();
  const drive = {
    uploadCandidateFile: async () => ({
      driveFileId: "drive-file-1",
      fileName: "candidate-1__resume.pdf",
      mimeType: "application/pdf",
      sizeBytes: 42,
    }),
  };
  const service = new CandidateFilesService(prisma, drive);

  const result = await service.upload({
    candidateId: "candidate-1",
    reference: "MC-2026-TEST",
    originalname: "resume.pdf",
    mimetype: "application/pdf",
    size: 42,
    buffer: Buffer.from("%PDF-test"),
  });

  assert.equal(result.fileName, "candidate-1__resume.pdf");
  assert.equal(prisma.records[0].status, "AVAILABLE");
  assert.equal(prisma.records[0].driveFileId, "drive-file-1");
  assert.equal(prisma.audits[0].eventType, "CANDIDATE_FILE_UPLOADED");
});

test("file upload validates a PDF reported as generic binary data", async () => {
  const prisma = createPrisma();
  let receivedMimeType;
  const drive = {
    uploadCandidateFile: async ({ mimeType }) => {
      receivedMimeType = mimeType;
      return {
        driveFileId: "drive-file-1",
        fileName: "candidate-1__resume.pdf",
        mimeType,
        sizeBytes: 42,
      };
    },
  };
  const service = new CandidateFilesService(prisma, drive);

  await service.upload({
    candidateId: "candidate-1",
    reference: "MC-2026-TEST",
    originalname: "resume.pdf",
    mimetype: "application/octet-stream",
    size: 42,
    buffer: Buffer.from("%PDF-test"),
  });

  assert.equal(receivedMimeType, "application/pdf");
});

test("file upload retains a failed attempt for reconciliation", async () => {
  const prisma = createPrisma();
  const drive = {
    uploadCandidateFile: async () => {
      throw new Error("Drive unavailable");
    },
  };
  const service = new CandidateFilesService(prisma, drive);

  await assert.rejects(
    service.upload({
      candidateId: "candidate-1",
      reference: "MC-2026-TEST",
      originalname: "resume.pdf",
      mimetype: "application/pdf",
      size: 42,
      buffer: Buffer.from("%PDF-test"),
    }),
    /Drive unavailable/,
  );

  assert.equal(prisma.records[0].status, "UPLOAD_FAILED");
  assert.equal(prisma.records[0].driveFileId, undefined);
  assert.equal(prisma.audits[0].eventType, "CANDIDATE_FILE_UPLOAD_FAILED");
});

test("file upload rejects content that does not match its declared MIME type", async () => {
  const service = new CandidateFilesService(createPrisma(), {
    uploadCandidateFile: async () => ({
      driveFileId: "drive-file-1",
      fileName: "resume.pdf",
      mimeType: "application/pdf",
      sizeBytes: 42,
    }),
  });

  await assert.rejects(
    service.upload({
      candidateId: "candidate-1",
      reference: "MC-2026-TEST",
      originalname: "resume.pdf",
      mimetype: "application/pdf",
      size: 42,
      buffer: Buffer.from("not a PDF"),
      category: "CV",
    }),
    /contenu du fichier/i,
  );
});

test("targeted upload requires and persists the request item context", async () => {
  const prisma = createPrisma();
  prisma.informationRequest = {
    findFirst: async () => ({
      id: "request-1",
      candidateId: "candidate-1",
      status: "OPEN",
      dueAt: null,
      items: [
        {
          key: "resume",
          inputType: "FILE",
          fileCategory: "CV",
          acceptedMimeTypes: ["application/pdf"],
          maxSizeBytes: 1024,
        },
      ],
    }),
  };
  const service = new CandidateFilesService(prisma, {
    uploadCandidateFile: async () => ({
      driveFileId: "drive-file-1",
      fileName: "resume.pdf",
      mimeType: "application/pdf",
      sizeBytes: 42,
    }),
  });

  const result = await service.upload({
    candidateId: "candidate-1",
    reference: "MC-2026-TEST",
    originalname: "resume.pdf",
    mimetype: "application/pdf",
    size: 42,
    buffer: Buffer.from("%PDF-test"),
    category: "CV",
    informationRequestId: "request-1",
    informationItemKey: "resume",
  });

  assert.equal(result.id, "file-1");
  assert.equal(prisma.records[0].informationRequestId, "request-1");
  assert.equal(prisma.records[0].informationItemKey, "resume");
});

test("targeted upload rejects a file category that does not match the requested item", async () => {
  const prisma = createPrisma();
  prisma.informationRequest = {
    findFirst: async () => ({
      id: "request-1",
      candidateId: "candidate-1",
      status: "OPEN",
      dueAt: null,
      items: [
        {
          key: "resume",
          inputType: "FILE",
          fileCategory: "CV",
          acceptedMimeTypes: [],
        },
      ],
    }),
  };
  const service = new CandidateFilesService(prisma, {
    uploadCandidateFile: async () => ({
      driveFileId: "drive-file-1",
      fileName: "resume.pdf",
      mimeType: "application/pdf",
      sizeBytes: 42,
    }),
  });

  await assert.rejects(
    service.upload({
      candidateId: "candidate-1",
      reference: "MC-2026-TEST",
      originalname: "resume.pdf",
      mimetype: "application/pdf",
      size: 42,
      buffer: Buffer.from("%PDF-test"),
      category: "PORTFOLIO",
      informationRequestId: "request-1",
      informationItemKey: "resume",
    }),
    /catégorie du fichier/i,
  );
});
