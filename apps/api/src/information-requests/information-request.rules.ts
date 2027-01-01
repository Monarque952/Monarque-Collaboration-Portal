import { BadRequestException } from "@nestjs/common";

export const INFORMATION_REQUEST_INPUT_TYPES = [
  "TEXT",
  "LONG_TEXT",
  "FILE",
  "URL",
] as const;

export type InformationRequestInputType =
  (typeof INFORMATION_REQUEST_INPUT_TYPES)[number];

export interface InformationRequestItemRule {
  key: string;
  label: string;
  description?: string;
  inputType: InformationRequestInputType;
  required: boolean;
  acceptedMimeTypes: string[];
  maxSizeBytes?: number;
  fileCategory?: string;
  sortOrder: number;
}

export interface AvailableInformationFile {
  itemKey: string;
  mimeType: string;
  sizeBytes: number;
}

export interface InformationResponseValidationInput {
  answers: Record<string, unknown>;
  fileIds: Record<string, string[]>;
  requireComplete: boolean;
  availableFiles?: Map<string, AvailableInformationFile>;
}

function fail(message: string): never {
  throw new BadRequestException(message);
}

function normalizeText(
  value: unknown,
  field: string,
  maxLength: number,
): string {
  if (typeof value !== "string") fail(`${field} doit être un texte`);
  const normalized = value.trim();
  if (normalized.length > maxLength)
    fail(`${field} dépasse la longueur maximale autorisée`);
  return normalized;
}

export function normalizeInformationRequestItems(
  input: readonly Record<string, unknown>[],
): InformationRequestItemRule[] {
  if (input.length === 0) fail("Une demande doit contenir au moins un élément");
  if (input.length > 20)
    fail("Une demande ne peut pas contenir plus de 20 éléments");

  const keys = new Set<string>();
  return input.map((item, index) => {
    const key = normalizeText(
      item.key,
      "La clé de l’élément",
      64,
    ).toLowerCase();
    if (!/^[a-z0-9][a-z0-9_-]{1,63}$/.test(key))
      fail(`La clé de l’élément « ${key} » est invalide`);
    if (keys.has(key)) fail("Chaque clé d’élément doit être unique");
    keys.add(key);

    const label = normalizeText(item.label, "Le libellé", 160);
    const inputType = normalizeText(
      item.inputType,
      `Le type de l’élément « ${key} »`,
      20,
    ).toUpperCase() as InformationRequestInputType;
    if (!INFORMATION_REQUEST_INPUT_TYPES.includes(inputType))
      fail(`Le type d’élément « ${inputType} » est invalide`);

    const required = item.required !== false;
    const acceptedMimeTypes = Array.isArray(item.acceptedMimeTypes)
      ? item.acceptedMimeTypes.map((mime) =>
          normalizeText(mime, "Le MIME autorisé", 120).toLowerCase(),
        )
      : [];
    const maxSizeBytes =
      item.maxSizeBytes === undefined || item.maxSizeBytes === null
        ? undefined
        : Number(item.maxSizeBytes);
    if (
      maxSizeBytes !== undefined &&
      (!Number.isSafeInteger(maxSizeBytes) || maxSizeBytes <= 0)
    )
      fail(`La taille maximale de l’élément « ${key} » est invalide`);

    const fileCategory =
      item.fileCategory === undefined
        ? undefined
        : normalizeText(
            item.fileCategory,
            "La catégorie de fichier",
            80,
          ).toUpperCase();
    if (inputType === "FILE" && !fileCategory)
      fail(`La catégorie de fichier est obligatoire pour « ${key} »`);
    if (inputType !== "FILE" && (acceptedMimeTypes.length || fileCategory))
      fail(`Les contraintes de fichier sont interdites pour « ${key} »`);

    return {
      key,
      label,
      description:
        item.description === undefined
          ? undefined
          : normalizeText(item.description, "La description", 1000),
      inputType,
      required,
      acceptedMimeTypes,
      maxSizeBytes,
      fileCategory,
      sortOrder: index,
    };
  });
}

export function validateInformationResponse(
  items: readonly InformationRequestItemRule[],
  input: InformationResponseValidationInput,
): void {
  const itemByKey = new Map(items.map((item) => [item.key, item]));
  for (const key of Object.keys(input.answers)) {
    if (!itemByKey.has(key))
      fail(`La réponse contient un élément inconnu : ${key}`);
  }
  for (const key of Object.keys(input.fileIds)) {
    const item = itemByKey.get(key);
    if (!item || item.inputType !== "FILE")
      fail(`Les fichiers ne sont pas autorisés pour l’élément « ${key} »`);
  }

  for (const item of items) {
    const rawAnswer = input.answers[item.key];
    const answer = typeof rawAnswer === "string" ? rawAnswer.trim() : rawAnswer;
    const fileIds = input.fileIds[item.key] ?? [];
    if (!Array.isArray(fileIds) || fileIds.some((id) => typeof id !== "string"))
      fail(`La liste de fichiers de « ${item.key} » est invalide`);

    if (input.requireComplete && item.required) {
      const missing =
        item.inputType === "FILE" ? fileIds.length === 0 : !answer;
      if (missing) fail(`La réponse à « ${item.label} » est obligatoire`);
    }

    if (item.inputType === "FILE") {
      if (!input.availableFiles) continue;
      for (const fileId of fileIds) {
        const file = input.availableFiles.get(fileId);
        if (!file || file.itemKey !== item.key)
          fail(`Le fichier n’est pas associé au bon élément « ${item.key} »`);
        if (
          item.acceptedMimeTypes.length &&
          !item.acceptedMimeTypes.includes(file.mimeType.toLowerCase())
        )
          fail(`Le type MIME du fichier de « ${item.key} » n’est pas accepté`);
        if (item.maxSizeBytes && file.sizeBytes > item.maxSizeBytes)
          fail(`La taille du fichier de « ${item.key} » dépasse la limite`);
      }
    } else if (fileIds.length > 0) {
      fail(`Les fichiers ne sont pas autorisés pour l’élément « ${item.key} »`);
    }

    if (item.inputType === "URL" && answer) {
      try {
        new URL(String(answer));
      } catch {
        fail(`La valeur de « ${item.label} » doit être une URL valide`);
      }
    }
  }
}
