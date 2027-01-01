import {
  Body,
  Controller,
  Post,
  Param,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  BadRequestException,
  Get,
  Delete,
  Res,
} from "@nestjs/common";
import type { Response } from "express";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { CandidateSessionGuard } from "../access/candidate-session.guard";
import { CandidateFilesService } from "./candidate-files.service";

type RequestWithCandidate = { candidateId?: string };
type UploadedMemoryFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
  "text/csv",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".xlsx",
  ".pptx",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".txt",
  ".csv",
]);

const GENERIC_MIME_TYPES = new Set([
  "",
  "application/octet-stream",
  "binary/octet-stream",
]);

function hasAllowedExtension(fileName: string): boolean {
  const normalized = fileName.toLowerCase();
  return [...ALLOWED_EXTENSIONS].some((extension) =>
    normalized.endsWith(extension),
  );
}

@Controller("candidates/:reference/files")
export class CandidateFilesController {
  constructor(private readonly files: CandidateFilesService) {}

  @Post()
  @UseGuards(CandidateSessionGuard)
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024, files: 1 },
      fileFilter: (_request, file, callback) => {
        const allowedByMime = ALLOWED_MIME_TYPES.has(file.mimetype);
        // MIME values reported by desktop/cloud-backed browsers are not
        // consistent. The service canonicalizes MIME from the extension and
        // validates the actual bytes, so an allowed extension must not be
        // rejected before it reaches that authoritative validation.
        const allowedByExtension = hasAllowedExtension(file.originalname);
        const allowedGenericMime =
          GENERIC_MIME_TYPES.has(file.mimetype) && allowedByExtension;
        callback(
          null,
          allowedByMime || allowedGenericMime || allowedByExtension,
        );
      },
    }),
  )
  async upload(
    @Param("reference") reference: string,
    @Req() request: RequestWithCandidate,
    @Body("category") category: string | undefined,
    @Body("informationRequestId") informationRequestId: string | undefined,
    @Body("informationItemKey") informationItemKey: string | undefined,
    @UploadedFile() file?: UploadedMemoryFile,
  ) {
    if (!file || !request.candidateId) {
      throw new BadRequestException("Un fichier est requis");
    }

    return this.files.upload({
      candidateId: request.candidateId,
      reference,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      buffer: file.buffer,
      category,
      informationRequestId,
      informationItemKey,
    });
  }

  @Get()
  @UseGuards(CandidateSessionGuard)
  async list(
    @Param("reference") reference: string,
    @Req() request: RequestWithCandidate,
  ) {
    return this.files.listForCandidate(request.candidateId!, reference);
  }

  @Get(":fileId/download")
  @UseGuards(CandidateSessionGuard)
  async download(
    @Param("reference") reference: string,
    @Param("fileId") fileId: string,
    @Req() request: RequestWithCandidate,
    @Res() response: Response,
  ) {
    const file = await this.files.getForCandidate(
      request.candidateId!,
      reference,
      fileId,
    );
    response.setHeader("Content-Type", file.download.mimeType);
    response.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.download.fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
    );
    file.download.stream.pipe(response);
  }

  @Delete(":fileId")
  @UseGuards(CandidateSessionGuard)
  delete(
    @Param("reference") reference: string,
    @Param("fileId") fileId: string,
    @Req() request: RequestWithCandidate,
  ) {
    return this.files.deleteForCandidate(
      request.candidateId!,
      reference,
      fileId,
    );
  }
}
