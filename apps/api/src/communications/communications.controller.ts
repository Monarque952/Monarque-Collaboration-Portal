import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { CandidateSessionGuard } from "../access/candidate-session.guard";
import { AdminGuard, RequestWithAdmin } from "../admin/admin.guard";
import { CommunicationsService } from "./communications.service";

@Controller("candidates")
export class CommunicationsController {
  constructor(private readonly communications: CommunicationsService) {}

  @Get(":reference/messages")
  @UseGuards(CandidateSessionGuard)
  list(
    @Param("reference") reference: string,
    @Req() request: { candidateId?: string },
  ) {
    return this.communications.listForCandidate(
      request.candidateId!,
      reference,
    );
  }

  @Post(":reference/messages")
  @UseGuards(AdminGuard)
  send(
    @Param("reference") reference: string,
    @Body() body: { subject: string; body: string },
    @Req() request: RequestWithAdmin,
  ) {
    return this.communications.sendOfficialMessage(
      reference,
      body.subject,
      body.body,
      request.admin!.subject,
    );
  }
}
