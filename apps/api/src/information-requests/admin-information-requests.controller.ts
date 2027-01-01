import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AdminGuard, RequestWithAdmin } from "../admin/admin.guard";
import { CloseInformationRequestDto } from "./dto/close-information-request.dto";
import { CreateInformationRequestDto } from "./dto/create-information-request.dto";
import { RemindInformationRequestDto } from "./dto/remind-information-request.dto";
import { InformationRequestsService } from "./information-requests.service";

@Controller("admin/candidates/:reference/information-requests")
@UseGuards(AdminGuard)
export class AdminInformationRequestsController {
  constructor(private readonly requests: InformationRequestsService) {}

  @Post()
  create(
    @Param("reference") reference: string,
    @Body() dto: CreateInformationRequestDto,
    @Req() request: RequestWithAdmin,
  ) {
    return this.requests.createForAdmin(reference, dto, request.admin!.subject);
  }

  @Get()
  list(@Param("reference") reference: string) {
    return this.requests.listForAdmin(reference);
  }

  @Get(":requestId")
  get(
    @Param("reference") reference: string,
    @Param("requestId") requestId: string,
  ) {
    return this.requests.getForAdmin(reference, requestId);
  }

  @Post(":requestId/reminders")
  remind(
    @Param("reference") reference: string,
    @Param("requestId") requestId: string,
    @Body() dto: RemindInformationRequestDto,
    @Req() request: RequestWithAdmin,
  ) {
    return this.requests.remindForAdmin(
      reference,
      requestId,
      request.admin!.subject,
      dto.message,
    );
  }

  @Patch(":requestId/close")
  close(
    @Param("reference") reference: string,
    @Param("requestId") requestId: string,
    @Body() dto: CloseInformationRequestDto,
    @Req() request: RequestWithAdmin,
  ) {
    return this.requests.closeForAdmin(
      reference,
      requestId,
      request.admin!.subject,
      dto.reason,
    );
  }
}
