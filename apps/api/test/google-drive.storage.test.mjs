import assert from "node:assert/strict";
import test from "node:test";
import { GoogleDriveStorage } from "../dist/storage/google-drive.storage.js";

test("Drive storage refuses uploads without a target folder", async () => {
  const storage = new GoogleDriveStorage({ get: () => undefined });

  await assert.rejects(
    storage.uploadCandidateFile({
      candidateId: "candidate-1",
      fileName: "resume.pdf",
      mimeType: "application/pdf",
      content: Buffer.from("test"),
    }),
    /GOOGLE_DRIVE_CANDIDATE_FILES_FOLDER_ID/,
  );
});
