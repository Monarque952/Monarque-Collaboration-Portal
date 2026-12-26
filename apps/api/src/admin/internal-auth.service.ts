import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import type { AdminRole } from "./admin.guard";

const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export interface AdminSessionIdentity {
  role: AdminRole;
  subject: string;
  expiresAt: Date;
}

@Injectable()
export class InternalAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async login(
    secret: string,
  ): Promise<AdminSessionIdentity & { accessToken: string }> {
    const normalizedSecret = secret.trim();
    const decisionToken = this.config.get<string>("ADMIN_DECISION_MAKER_TOKEN");
    const reviewerToken = this.config.get<string>("ADMIN_REVIEWER_TOKEN");
    const role =
      decisionToken && this.safeEqual(normalizedSecret, decisionToken)
        ? "DECISION_MAKER"
        : reviewerToken && this.safeEqual(normalizedSecret, reviewerToken)
          ? "REVIEWER"
          : null;
    if (!role) throw new UnauthorizedException("Code opérateur invalide");

    const subject = role === "DECISION_MAKER" ? "decision-maker" : "reviewer";
    const accessToken = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_MS);
    await this.prisma.adminSession.create({
      data: {
        tokenHash: this.hashSecret(accessToken),
        role,
        subject,
        expiresAt,
      },
    });
    return {
      accessToken,
      role,
      subject,
      expiresAt,
    };
  }

  async authenticate(token: string): Promise<AdminSessionIdentity> {
    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash: this.hashSecret(token) },
      select: { role: true, subject: true, expiresAt: true, revokedAt: true },
    });
    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException("Session interne invalide ou expirée");
    }
    await this.prisma.adminSession.updateMany({
      where: { tokenHash: this.hashSecret(token), revokedAt: null },
      data: { lastUsedAt: new Date() },
    });
    if (session.role !== "REVIEWER" && session.role !== "DECISION_MAKER") {
      throw new UnauthorizedException("Rôle interne invalide");
    }
    return {
      role: session.role,
      subject: session.subject,
      expiresAt: session.expiresAt,
    };
  }

  async revoke(token: string): Promise<void> {
    await this.prisma.adminSession.updateMany({
      where: { tokenHash: this.hashSecret(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private hashSecret(value: string): string {
    const pepper = this.config.get<string>("ACCESS_CODE_PEPPER");
    if (!pepper) throw new Error("ACCESS_CODE_PEPPER is not configured");
    return createHash("sha256").update(`${pepper}:${value}`).digest("hex");
  }

  private safeEqual(left: string, right: string): boolean {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
