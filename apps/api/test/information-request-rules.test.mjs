import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeInformationRequestItems,
  validateInformationResponse,
} from "../dist/information-requests/information-request.rules.js";

const baseItems = [
  {
    key: "context",
    label: "Contexte complémentaire",
    inputType: "LONG_TEXT",
    required: true,
  },
  {
    key: "supporting-document",
    label: "Document justificatif",
    inputType: "FILE",
    required: true,
    fileCategory: "CERTIFICATE",
    acceptedMimeTypes: ["application/pdf"],
    maxSizeBytes: 2_000_000,
  },
];

test("normalizes request items and rejects duplicate or unsupported definitions", () => {
  const normalized = normalizeInformationRequestItems(baseItems);
  assert.deepEqual(normalized[0], {
    key: "context",
    label: "Contexte complémentaire",
    description: undefined,
    inputType: "LONG_TEXT",
    required: true,
    acceptedMimeTypes: [],
    maxSizeBytes: undefined,
    fileCategory: undefined,
    sortOrder: 0,
  });
  assert.throws(
    () =>
      normalizeInformationRequestItems([
        ...baseItems,
        { ...baseItems[0], label: "Autre libellé" },
      ]),
    /clé.*unique|unique.*clé/i,
  );
  assert.throws(
    () =>
      normalizeInformationRequestItems([
        { key: "unknown", label: "Invalide", inputType: "VIDEO" },
      ]),
    /type.*invalide|inputType/i,
  );
});

test("requires every mandatory answer and file on final submission", () => {
  assert.throws(
    () =>
      validateInformationResponse(baseItems, {
        answers: {},
        fileIds: {},
        requireComplete: true,
      }),
    /obligatoire|requis/i,
  );

  assert.doesNotThrow(() =>
    validateInformationResponse(baseItems, {
      answers: { context: "Texte fourni" },
      fileIds: { "supporting-document": ["file-1"] },
      requireComplete: true,
      availableFiles: new Map([
        [
          "file-1",
          {
            itemKey: "supporting-document",
            mimeType: "application/pdf",
            sizeBytes: 500_000,
          },
        ],
      ]),
    }),
  );
});

test("allows an incomplete draft but rejects a mismatched file association", () => {
  assert.doesNotThrow(() =>
    validateInformationResponse(baseItems, {
      answers: {},
      fileIds: {},
      requireComplete: false,
    }),
  );

  assert.throws(
    () =>
      validateInformationResponse(baseItems, {
        answers: { context: "Texte fourni" },
        fileIds: { "supporting-document": ["file-1"] },
        requireComplete: true,
        availableFiles: new Map([
          [
            "file-1",
            {
              itemKey: "other-item",
              mimeType: "application/pdf",
              sizeBytes: 500_000,
            },
          ],
        ]),
      }),
    /élément|fichier|association/i,
  );
});
