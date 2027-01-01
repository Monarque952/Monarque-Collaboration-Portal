import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { GoogleDriveStorage } from "../storage/google-drive.storage";
import { serializeCandidateFile } from "./candidate-file-serialization";

export interface CandidateUpload {
  candidateId: string;
  reference: string;
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  category?: string;
  informationRequestId?: string;
  informationItemKey?: string;
}

export const CANDIDATE_FILE_CATEGORIES = [
  "PHOTO",
  "CV",
  "PORTFOLIO",
  "PROJECT",
  "CERTIFICATE",
  "REFERENCE",
  "COMMERCIAL_EXPERIENCE",
  "SUPPORT_DEPLOYMENT",
  "OTHER",
] as const;

const TEXT_MIME_TYPES = new Set(["text/plain", "text/csv"]);
const ZIP_MIME_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

const MIME_TYPES_BY_EXTENSION: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".txt": "text/plain",
  ".csv": "text/csv",
};

export function normalizeCandidateFileMimeType(
  fileName: string,
  reportedMimeType: string,
): string {
  const extension = fileName.slice(fileName.lastIndexOf(".")).toLowerCase();
  return MIME_TYPES_BY_EXTENSION[extension] ?? reportedMimeType;
}

function hasPrefix(buffer: Buffer, prefix: number[]): boolean {
  return prefix.every((byte, index) => buffer[index] === byte);
}

function hasWebpSignature(buffer: Buffer): boolean {
  return (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}

function validateContent(mimeType: string, buffer: Buffer): void {
  if (buffer.length === 0) {
    throw new BadRequestException("Le fichier est vide");
  }
  const valid =
    (mimeType === "application/pdf" &&
      buffer.subarray(0, 5).toString() === "%PDF-") ||
    (mimeType === "image/jpeg" && hasPrefix(buffer, [0xff, 0xd8, 0xff])) ||
    (mimeType === "image/png" && hasPrefix(buffer, [0x89, 0x50, 0x4e, 0x47])) ||
    (mimeType === "image/webp" && hasWebpSignature(buffer)) ||
    (mimeType === "application/msword" &&
      hasPrefix(buffer, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) ||
    (ZIP_MIME_TYPES.has(mimeType) &&
      hasPrefix(buffer, [0x50, 0x4b, 0x03, 0x04])) ||
    (TEXT_MIME_TYPES.has(mimeType) && !buffer.includes(0));
  if (!valid) {
    throw new BadRequestException(
      "Le contenu du fichier ne correspond pas à son type",
    );
  }
}

@Injectable()
export class CandidateFilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly drive: GoogleDriveStorage,
  ) {}

  async upload(input: CandidateUpload) {
    const category = input.category ?? "OTHER";
    if (!(CANDIDATE_FILE_CATEGORIES as readonly string[]).includes(category)) {
      throw new BadRequestException("Catégorie de fichier invalide");
    }
    const mimeType = normalizeCandidateFileMimeType(
      input.originalname,
      input.mimetype,
    );
    validateContent(mimeType, input.buffer);
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: input.candidateId, reference: input.reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidat introuvable");

    let informationContext: { requestId: string; itemKey: string } | undefined;
    if (input.informationRequestId || input.informationItemKey) {
      if (!input.informationRequestId || !input.informationItemKey) {
        throw new BadRequestException(
          "Le contexte de la demande est incomplet",
        );
      }
      const request = await this.prisma.informationRequest.findFirst({
        where: {
          id: input.informationRequestId,
          candidateId: input.candidateId,
          status: "OPEN",
        },
        include: { items: true },
      });
      if (!request || (request.dueAt && request.dueAt <= new Date())) {
        throw new ConflictException("Cette demande n’accepte plus de fichier");
      }
      const item = request.items.find(
        (candidateItem: { key: string }) =>
          candidateItem.key === input.informationItemKey,
      );
      if (!item || item.inputType !== "FILE") {
        throw new BadRequestException("Cet élément n’accepte pas de fichier");
      }
      if (item.fileCategory && item.fileCategory !== category) {
        throw new BadRequestException(
          "La catégorie du fichier ne correspond pas à la demande",
        );
      }
      if (
        item.acceptedMimeTypes.length &&
        !item.acceptedMimeTypes.includes(mimeType)
      ) {
        throw new BadRequestException(
          "Le type MIME du fichier n’est pas accepté pour cet élément",
        );
      }
      if (item.maxSizeBytes && input.size > item.maxSizeBytes) {
        throw new BadRequestException("Le fichier dépasse la taille demandée");
      }
      informationContext = {
        requestId: request.id,
        itemKey: item.key,
      };
    }

    const file = await this.prisma.candidateFile.create({
      data: {
        candidateId: input.candidateId,
        fileName: input.originalname,
        mimeType,
        category,
        informationRequestId: informationContext?.requestId,
        informationItemKey: informationContext?.itemKey,
        sizeBytes: input.size,
        status: "UPLOADING",
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        category: true,
        sizeBytes: true,
        createdAt: true,
      },
    });

    try {
      const stored = await this.drive.uploadCandidateFile({
        candidateId: input.candidateId,
        fileName: input.originalname,
        mimeType,
        content: input.buffer,
      });

      await this.prisma.candidateFile.update({
        where: { id: file.id },
        data: {
          driveFileId: stored.driveFileId,
          fileName: stored.fileName,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          status: "AVAILABLE",
        },
      });
    } catch (error) {
      await this.prisma.candidateFile.update({
        where: { id: file.id },
        data: { status: "UPLOAD_FAILED" },
      });
      await this.prisma.auditEvent.create({
        data: {
          candidateId: input.candidateId,
          eventType: "CANDIDATE_FILE_UPLOAD_FAILED",
          metadata: { fileId: file.id },
        },
      });
      throw error;
    }

    const availableFile = await this.prisma.candidateFile.findUniqueOrThrow({
      where: { id: file.id },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        category: true,
        sizeBytes: true,
        createdAt: true,
      },
    });

    await this.prisma.auditEvent.create({
      data: {
        candidateId: input.candidateId,
        eventType: "CANDIDATE_FILE_UPLOADED",
        metadata: { fileId: availableFile.id },
      },
    });

    return {
      id: availableFile.id,
      fileName: availableFile.fileName,
      mimeType: availableFile.mimeType,
      category: availableFile.category,
      sizeBytes: Number(availableFile.sizeBytes ?? input.size),
      uploadedAt: availableFile.createdAt,
    };
  }

  async getForCandidate(
    candidateId: string,
    reference: string,
    fileId: string,
  ) {
    const file = await this.prisma.candidateFile.findFirst({
      where: {
        id: fileId,
        candidateId,
        candidate: { reference },
        status: "AVAILABLE",
      },
      select: { id: true, driveFileId: true, fileName: true, mimeType: true },
    });
    if (!file?.driveFileId) throw new NotFoundException("Fichier introuvable");
    return {
      ...file,
      download: await this.drive.downloadCandidateFile(file.driveFileId),
    };
  }

  async listForCandidate(candidateId: string, reference: string) {
    const files = await this.prisma.candidateFile.findMany({
      where: { candidateId, candidate: { reference }, status: "AVAILABLE" },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        category: true,
        sizeBytes: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return files.map(serializeCandidateFile);
  }

  async deleteForCandidate(
    candidateId: string,
    reference: string,
    fileId: string,
  ) {
    const file = await this.prisma.candidateFile.findFirst({
      where: {
        id: fileId,
        candidateId,
        candidate: { reference },
        status: "AVAILABLE",
      },
      select: { id: true, driveFileId: true },
    });
    if (!file?.driveFileId) throw new NotFoundException("Fichier introuvable");
    await this.drive.deleteCandidateFile(file.driveFileId);
    await this.prisma.candidateFile.update({
      where: { id: file.id },
      data: { status: "DELETED", driveFileId: null },
    });
    await this.prisma.auditEvent.create({
      data: {
        candidateId,
        eventType: "CANDIDATE_FILE_DELETED",
        metadata: { fileId: file.id },
      },
    });
    return { deleted: true };
  }
}
