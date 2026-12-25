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
import { AssessmentsService } from "./assessments.service";
import { SubmitAssessmentDto } from "./dto/submit-assessment.dto";

@Controller("candidates/:reference/assessments")
@UseGuards(CandidateSessionGuard)
export class AssessmentsController {
  constructor(private readonly assessments: AssessmentsService) {}

  @Get()
  list(
    @Param("reference") reference: string,
    @Req() request: { candidateId?: string },
  ) {
    return this.assessments.listForCandidate(request.candidateId!, reference);
  }

  @Post(":invitationId/submissions")
  submit(
    @Param("reference") reference: string,
    @Param("invitationId") invitationId: string,
    @Req() request: { candidateId?: string },
    @Body() dto: SubmitAssessmentDto,
  ) {
    return this.assessments.submit(
      request.candidateId!,
      reference,
      invitationId,
      dto,
    );
  }
}
