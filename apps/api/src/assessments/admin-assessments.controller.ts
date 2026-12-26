import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AdminGuard, RequestWithAdmin } from "../admin/admin.guard";
import { AssessmentsService } from "./assessments.service";
import { CreateTemplateDto } from "./dto/create-template.dto";
import { CreateInvitationDto } from "./dto/create-invitation.dto";
import { CreateObservationDto } from "./dto/create-observation.dto";
import { UpdateInvitationStatusDto } from "./dto/update-invitation-status.dto";

@Controller("admin/assessments")
@UseGuards(AdminGuard)
export class AdminAssessmentsController {
  constructor(private readonly assessments: AssessmentsService) {}
  @Post("templates") createTemplate(@Body() dto: CreateTemplateDto) {
    return this.assessments.createTemplate(dto);
  }
  @Post("candidates/:reference/invitations") invite(
    @Param("reference") reference: string,
    @Body() dto: CreateInvitationDto,
  ) {
    return this.assessments.invite(
      reference,
      dto.templateId,
      new Date(dto.expiresAt),
    );
  }
  @Post("invitations/:invitationId/observations") observe(
    @Param("invitationId") invitationId: string,
    @Body() dto: CreateObservationDto,
    @Req() request: RequestWithAdmin,
  ) {
    return this.assessments.addObservation(
      invitationId,
      request.admin!.subject,
      dto.notes,
      dto.score,
    );
  }

  @Patch("invitations/:invitationId/status") updateStatus(
    @Param("invitationId") invitationId: string,
    @Body() dto: UpdateInvitationStatusDto,
  ) {
    return this.assessments.updateInvitationStatus(invitationId, dto.status);
  }
}
