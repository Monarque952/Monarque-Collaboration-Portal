import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Response } from "express";
import { AdminGuard, RequestWithAdmin } from "./admin.guard";
import { AdminService } from "./admin.service";
import { AdminListDto } from "./dto/admin-list.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";

@Controller("admin/candidates")
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  list(@Query() filters: AdminListDto) {
    return this.admin.list(filters);
  }

  @Get(":reference/status-options")
  getStatusOptions(@Param("reference") reference: string) {
    return this.admin.getStatusOptions(reference);
  }

  @Get(":reference")
  get(@Param("reference") reference: string) {
    return this.admin.get(reference);
  }

  @Get(":reference/files/:fileId/download")
  async downloadFile(
    @Param("reference") reference: string,
    @Param("fileId") fileId: string,
    @Res() response: Response,
  ) {
    const file = await this.admin.downloadFile(reference, fileId);
    response.setHeader("Content-Type", file.download.mimeType);
    response.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.download.fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
    );
    file.download.stream.pipe(response);
  }

  @Patch(":reference/status")
  updateStatus(
    @Param("reference") reference: string,
    @Body() dto: UpdateStatusDto,
    @Req() request: RequestWithAdmin,
    @Headers("idempotency-key") idempotencyKey?: string,
  ) {
    return this.admin.updateStatus(
      reference,
      dto.status,
      request.admin!.subject,
      request.admin!.role,
      dto.reason,
      idempotencyKey,
    );
  }

  @Post(":reference/notes")
  createNote(
    @Param("reference") reference: string,
    @Body("body") body: string,
    @Req() request: RequestWithAdmin,
  ) {
    return this.admin.createNote(reference, request.admin!.subject, body);
  }
}
