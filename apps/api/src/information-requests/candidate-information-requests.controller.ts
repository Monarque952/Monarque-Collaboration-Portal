import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import { CandidateSessionGuard } from "../access/candidate-session.guard";
import { InformationResponseDto } from "./dto/information-response.dto";
import { InformationRequestsService } from "./information-requests.service";

type RequestWithCandidate = { candidateId?: string };

@Controller("candidates/:reference/information-requests")
@UseGuards(CandidateSessionGuard)
export class CandidateInformationRequestsController {
  constructor(private readonly requests: InformationRequestsService) {}

  @Get()
  list(
    @Param("reference") reference: string,
    @Req() request: RequestWithCandidate,
  ) {
    return this.requests.listForCandidate(request.candidateId!, reference);
  }

  @Get(":requestId")
  get(
    @Param("reference") reference: string,
    @Param("requestId") requestId: string,
    @Req() request: RequestWithCandidate,
  ) {
    return this.requests.getForCandidate(
      request.candidateId!,
      reference,
      requestId,
    );
  }

  @Put(":requestId/response")
  saveDraft(
    @Param("reference") reference: string,
    @Param("requestId") requestId: string,
    @Body() dto: InformationResponseDto,
    @Req() request: RequestWithCandidate,
  ) {
    return this.requests.saveDraft(
      request.candidateId!,
      reference,
      requestId,
      dto,
    );
  }

  @Post(":requestId/response/submit")
  submit(
    @Param("reference") reference: string,
    @Param("requestId") requestId: string,
    @Body() dto: InformationResponseDto,
    @Req() request: RequestWithCandidate,
  ) {
    return this.requests.submitResponse(
      request.candidateId!,
      reference,
      requestId,
      dto,
    );
  }
}
