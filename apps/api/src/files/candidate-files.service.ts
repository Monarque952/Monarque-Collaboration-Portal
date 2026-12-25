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

    const file = await this.prisma.candidateFile.create({
      data: {
        candidateId: input.candidateId,
        fileName: input.originalname,
        mimeType: input.mimetype,
        sizeBytes: input.size,
        status: "UPLOADING",
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
      },
    });

    try {
      const stored = await this.drive.uploadCandidateFile({
        candidateId: input.candidateId,
        fileName: input.originalname,
        mimeType: input.mimetype,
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
    return this.prisma.candidateFile.findMany({
      where: { candidateId, candidate: { reference }, status: "AVAILABLE" },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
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
