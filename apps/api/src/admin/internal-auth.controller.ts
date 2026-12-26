import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AdminGuard, RequestWithAdmin } from "./admin.guard";
import { InternalAuthService } from "./internal-auth.service";
import { InternalLoginDto } from "./dto/internal-login.dto";
import {
  clearAdminSessionCookie,
  readAdminSessionToken,
  setAdminSessionCookie,
} from "./admin-session-cookie";
import { UseGuards } from "@nestjs/common";

@Controller("internal-auth")
export class InternalAuthController {
  constructor(private readonly auth: InternalAuthService) {}

  @Post("login")
  async login(
    @Body() dto: InternalLoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const session = await this.auth.login(dto.secret);
    setAdminSessionCookie(
      response,
      session.accessToken,
      process.env.NODE_ENV === "production",
    );
    return {
      authenticated: true,
      role: session.role,
      subject: session.subject,
      expiresAt: session.expiresAt,
    };
  }

  @Get("session")
  @UseGuards(AdminGuard)
  session(@Req() request: RequestWithAdmin) {
    if (!request.admin) throw new UnauthorizedException("Session requise");
    return { authenticated: true, ...request.admin };
  }

  @Post("logout")
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const token =
      request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1] ??
      readAdminSessionToken(request);
    if (token) await this.auth.revoke(token);
    clearAdminSessionCookie(response, process.env.NODE_ENV === "production");
    return { loggedOut: true };
  }
}
