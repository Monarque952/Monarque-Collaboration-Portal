import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

export type AdminRole = "REVIEWER" | "DECISION_MAKER";
export type RequestWithAdmin = {
  headers: { authorization?: string };
  admin?: { role: AdminRole; subject: string };
};

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithAdmin>();
    const token = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    const reviewerToken = this.config.get<string>("ADMIN_REVIEWER_TOKEN");
    const decisionToken = this.config.get<string>("ADMIN_DECISION_MAKER_TOKEN");
    if (!token || (!reviewerToken && !decisionToken)) {
      throw new UnauthorizedException("Authentification interne requise");
    }
    if (decisionToken && token === decisionToken) {
      request.admin = { role: "DECISION_MAKER", subject: "decision-maker" };
      return true;
    }
    if (reviewerToken && token === reviewerToken) {
      request.admin = { role: "REVIEWER", subject: "reviewer" };
      return true;
    }
    throw new UnauthorizedException("Authentification interne invalide");
  }
}
