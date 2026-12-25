import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CandidatesService } from "./candidates.service";
import { CreateCandidateDto } from "./dto/create-candidate.dto";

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
}
