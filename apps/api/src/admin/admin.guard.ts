import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { readAdminSessionToken } from "./admin-session-cookie";
import { InternalAuthService } from "./internal-auth.service";

export type AdminRole = "REVIEWER" | "DECISION_MAKER";
export type RequestWithAdmin = {
  headers: { authorization?: string; cookie?: string };
  admin?: { role: AdminRole; subject: string };
};

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly internalAuth: InternalAuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithAdmin>();
    const token = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    const reviewerToken = this.config.get<string>("ADMIN_REVIEWER_TOKEN");
    const decisionToken = this.config.get<string>("ADMIN_DECISION_MAKER_TOKEN");
    if (decisionToken && token === decisionToken) {
      request.admin = { role: "DECISION_MAKER", subject: "decision-maker" };
      return true;
    }
    if (reviewerToken && token === reviewerToken) {
      request.admin = { role: "REVIEWER", subject: "reviewer" };
      return true;
    }

    const sessionToken = token ?? readAdminSessionToken(request);
    if (!sessionToken) {
      throw new UnauthorizedException("Authentification interne requise");
    }
    const session = await this.internalAuth.authenticate(sessionToken);
    request.admin = { role: session.role, subject: session.subject };
    return true;
  }
}
