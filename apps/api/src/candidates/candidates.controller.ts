import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { CandidateSessionGuard } from "../access/candidate-session.guard";
import { CandidatesService } from "./candidates.service";
import { CreateCandidateDto } from "./dto/create-candidate.dto";
import { UpdateCandidateDto } from "./dto/update-candidate.dto";

type RequestWithCandidate = { candidateId?: string };

@Controller("candidates")
export class CandidatesController {
  constructor(private readonly candidates: CandidatesService) {}

  @Post()
  create(@Body() dto: CreateCandidateDto) {
    return this.candidates.create(dto);
  }

  @Get(":reference/status")
  getStatus(@Param("reference") reference: string) {
    return this.candidates.getPublicStatus(reference);
  }

  @Get(":reference/me")
  @UseGuards(CandidateSessionGuard)
  getMine(
    @Param("reference") reference: string,
    @Req() request: RequestWithCandidate,
  ) {
    return this.candidates.getMine(request.candidateId!, reference);
  }

  @Patch(":reference/me")
  @UseGuards(CandidateSessionGuard)
  updateMine(
    @Param("reference") reference: string,
    @Req() request: RequestWithCandidate,
    @Body() dto: UpdateCandidateDto,
  ) {
    return this.candidates.updateMine(request.candidateId!, reference, dto);
  }

  @Delete(":reference/me")
  @UseGuards(CandidateSessionGuard)
  requestDeletion(
    @Param("reference") reference: string,
    @Req() request: RequestWithCandidate,
  ) {
    return this.candidates.requestDeletion(request.candidateId!, reference);
  }
}
