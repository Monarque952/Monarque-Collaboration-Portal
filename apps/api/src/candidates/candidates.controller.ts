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
  Res,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { CandidateSessionGuard } from "../access/candidate-session.guard";
import { CandidatesService } from "./candidates.service";
import { CreateCandidateDto } from "./dto/create-candidate.dto";
import { UpdateCandidateDto } from "./dto/update-candidate.dto";
import {
  readCandidateReference,
  setCandidateReferenceCookie,
  setCandidateSessionCookie,
} from "../access/candidate-session-cookie";

type RequestWithCandidate = { candidateId?: string };

@Controller("candidates")
export class CandidatesController {
  constructor(private readonly candidates: CandidatesService) {}

  @Post()
  async create(
    @Body() dto: CreateCandidateDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.candidates.create(dto);
    if (result.initialAccessToken) {
      setCandidateSessionCookie(
        response,
        result.initialAccessToken,
        process.env.NODE_ENV === "production",
      );
      setCandidateReferenceCookie(
        response,
        result.reference,
        process.env.NODE_ENV === "production",
      );
    }
    const {
      initialAccessToken: _token,
      initialAccessExpiresAt: _expiresAt,
      ...candidate
    } = result;
    return candidate;
  }

  @Get(":reference/status")
  getStatus(@Param("reference") reference: string) {
    return this.candidates.getPublicStatus(reference);
  }

  @Get("me")
  @UseGuards(CandidateSessionGuard)
  getMineFromSession(
    @Req() request: RequestWithCandidate,
    @Req() rawRequest: Request,
  ) {
    const reference = readCandidateReference(rawRequest);
    return reference
      ? this.candidates.getMine(request.candidateId!, reference)
      : this.candidates.getMineById(request.candidateId!);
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

  @Delete(":reference/me/consents/:kind")
  @UseGuards(CandidateSessionGuard)
  revokeConsent(
    @Param("reference") reference: string,
    @Param("kind") kind: string,
    @Req() request: RequestWithCandidate,
  ) {
    return this.candidates.revokeConsent(request.candidateId!, reference, kind);
  }
}
