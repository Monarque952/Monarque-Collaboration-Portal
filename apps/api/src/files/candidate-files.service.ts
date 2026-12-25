import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { GoogleDriveStorage } from "../storage/google-drive.storage";

export interface CandidateUpload {
  candidateId: string;
  reference: string;
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class CandidateFilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly drive: GoogleDriveStorage,
  ) {}

  async upload(input: CandidateUpload) {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: input.candidateId, reference: input.reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidat introuvable");

    const stored = await this.drive.uploadCandidateFile({
      candidateId: input.candidateId,
      fileName: input.originalname,
      mimeType: input.mimetype,
      content: input.buffer,
    });

    const file = await this.prisma.candidateFile.create({
      data: {
        candidateId: input.candidateId,
        driveFileId: stored.driveFileId,
        fileName: input.originalname,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        status: "AVAILABLE",
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
      },
    });

    await this.prisma.auditEvent.create({
      data: {
        candidateId: input.candidateId,
        eventType: "CANDIDATE_FILE_UPLOADED",
        metadata: { fileId: file.id },
      },
    });

    return {
      id: file.id,
      fileName: file.fileName,
      mimeType: file.mimeType,
      sizeBytes: Number(file.sizeBytes ?? input.size),
      uploadedAt: file.createdAt,
    };
  }
}
