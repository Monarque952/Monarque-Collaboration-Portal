import {
  Body,
  Controller,
  Headers,
  Param,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { CandidateAccessService } from "./candidate-access.service";
import { RequestAccessCodeDto } from "./dto/request-access-code.dto";
import { VerifyAccessCodeDto } from "./dto/verify-access-code.dto";
import {
  clearCandidateReferenceCookie,
  clearCandidateSessionCookie,
  readCandidateSessionToken,
  setCandidateReferenceCookie,
  setCandidateSessionCookie,
} from "./candidate-session-cookie";

@Controller("candidates")
export class AccessController {
  constructor(private readonly access: CandidateAccessService) {}

  @Post(":reference/access/request")
  requestCode(
    @Param("reference") reference: string,
    @Body() dto: RequestAccessCodeDto,
  ) {
    return this.access.requestCode(reference, dto.email);
  }

  @Post("access/verify")
  async verifyCode(
    @Body() dto: VerifyAccessCodeDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.access.verifyCode(
      dto.reference,
      dto.email,
      dto.code,
    );
    setCandidateSessionCookie(
      response,
      result.accessToken,
      process.env.NODE_ENV === "production",
    );
    setCandidateReferenceCookie(
      response,
      dto.reference.trim().toUpperCase(),
      process.env.NODE_ENV === "production",
    );
    const { accessToken: _accessToken, ...sessionInfo } = result;
    return sessionInfo;
  }

  @Post("access/revoke")
  revoke(
    @Headers("authorization") authorization: string | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const token =
      authorization?.match(/^Bearer\s+(.+)$/i)?.[1] ??
      readCandidateSessionToken(request);
    if (!token) throw new UnauthorizedException("Session requise");
    const result = this.access.revoke(token);
    clearCandidateSessionCookie(
      response,
      process.env.NODE_ENV === "production",
    );
    clearCandidateReferenceCookie(
      response,
      process.env.NODE_ENV === "production",
    );
    return result;
  }
}
