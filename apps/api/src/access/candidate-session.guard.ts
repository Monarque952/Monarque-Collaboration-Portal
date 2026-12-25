import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { CandidateAccessService } from "./candidate-access.service";
import { readCandidateSessionToken } from "./candidate-session-cookie";
import type { Request } from "express";

type RequestWithCandidate = Request & {
  headers: { authorization?: string };
  cookies?: Record<string, string>;
  candidateId?: string;
};

@Injectable()
export class CandidateSessionGuard implements CanActivate {
  constructor(private readonly access: CandidateAccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithCandidate>();
    const authorization = request.headers.authorization;
    const token =
      authorization?.match(/^Bearer\s+(.+)$/i)?.[1] ??
      readCandidateSessionToken(request);
    if (!token) throw new UnauthorizedException("Session requise");

    const session = await this.access.authenticate(token);
    request.candidateId = session.candidateId;
    return true;
  }
}
