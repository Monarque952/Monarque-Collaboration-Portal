import {
  Controller,
  Post,
  Param,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  BadRequestException,
} from "@nestjs/common";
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
        const allowed = new Set([
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "image/jpeg",
          "image/png",
        ]);
        callback(null, allowed.has(file.mimetype));
      },
    }),
  )
  async upload(
    @Param("reference") reference: string,
    @Req() request: RequestWithCandidate,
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
    });
  }
}
