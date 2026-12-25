import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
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

  @Get(":reference")
  get(@Param("reference") reference: string) {
    return this.admin.get(reference);
  }

  @Patch(":reference/status")
  updateStatus(
    @Param("reference") reference: string,
    @Body() dto: UpdateStatusDto,
    @Req() request: RequestWithAdmin,
  ) {
    return this.admin.updateStatus(
      reference,
      dto.status,
      request.admin!.subject,
      request.admin!.role,
      dto.reason,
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
