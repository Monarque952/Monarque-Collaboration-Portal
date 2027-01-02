import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { EmailSender } from "./email.sender";

const ACCESS_CODE_TTL_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;

@Injectable()
export class CandidateAccessService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly email: EmailSender,
  ) {}

  async requestCode(
    reference: string,
    email: string,
  ): Promise<{ accepted: true }> {
    const candidate = await this.prisma.candidate.findFirst({
      where: { reference, email: email.trim().toLowerCase() },
      select: { id: true, reference: true, email: true },
    });

    if (!candidate) {
      return { accepted: true };
    }

    const code = randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + ACCESS_CODE_TTL_MS);
    await this.prisma.candidateAccessCode.create({
      data: {
        candidateId: candidate.id,
        codeHash: this.hashSecret(code),
        expiresAt,
      },
    });

    try {
      await this.email.sendAccessCode({
        recipient: candidate.email,
        candidateReference: candidate.reference,
        code,
        expiresAt,
      });
    } catch (error) {
      await this.prisma.auditEvent?.create({
        data: {
          candidateId: candidate.id,
          eventType: "CANDIDATE_ACCESS_CODE_DELIVERY_FAILED",
          metadata: {
            channel: "EMAIL",
            error:
              error instanceof Error
                ? error.message.slice(0, 200)
                : "SMTP unavailable",
          },
        },
      });
    }

    await this.prisma.auditEvent?.create({
      data: {
        candidateId: candidate.id,
        eventType: "CANDIDATE_ACCESS_CODE_REQUESTED",
      },
    });

    return { accepted: true };
  }

  async verifyCode(reference: string, email: string, code: string) {
    const candidate = await this.prisma.candidate.findFirst({
      where: {
        reference: reference.trim(),
        email: email.trim().toLowerCase(),
      },
      select: { id: true },
    });
    if (!candidate) throw new UnauthorizedException("Code invalide ou expiré");

    const grant = await this.prisma.candidateAccessCode.findFirst({
      where: {
        candidateId: candidate.id,
        consumedAt: null,
        expiresAt: { gt: new Date() },
        attemptCount: { lt: MAX_ATTEMPTS },
      },
      orderBy: { createdAt: "desc" },
    });
    if (!grant) throw new UnauthorizedException("Code invalide ou expiré");

    const valid = this.safeEqual(grant.codeHash, this.hashSecret(code));
    if (!valid) {
      const attempts = grant.attemptCount + 1;
      await this.prisma.candidateAccessCode.update({
        where: { id: grant.id },
        data: { attemptCount: attempts },
      });
      throw new UnauthorizedException("Code invalide ou expiré");
    }

    const rawToken = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await this.prisma.$transaction([
      this.prisma.candidateAccessCode.update({
        where: { id: grant.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.candidateSession.create({
        data: {
          candidateId: candidate.id,
          tokenHash: this.hashSecret(rawToken),
          expiresAt,
        },
      }),
    ]);

    return { accessToken: rawToken, expiresAt };
  }

  async createInitialSession(candidateId: string) {
    const rawToken = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await this.prisma.candidateSession.create({
      data: {
        candidateId,
        tokenHash: this.hashSecret(rawToken),
        expiresAt,
      },
    });
    return { accessToken: rawToken, expiresAt };
  }

  async authenticate(token: string) {
    const session = await this.prisma.candidateSession.findUnique({
      where: { tokenHash: this.hashSecret(token) },
      select: { id: true, candidateId: true, expiresAt: true, revokedAt: true },
    });
    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException("Session invalide ou expirée");
    }

    await this.prisma.candidateSession.update({
      where: { id: session.id },
      data: { lastUsedAt: new Date() },
    });
    return { candidateId: session.candidateId };
  }

  async revoke(token: string): Promise<{ revoked: true }> {
    await this.prisma.candidateSession.updateMany({
      where: { tokenHash: this.hashSecret(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { revoked: true };
  }

  private hashSecret(value: string): string {
    const pepper = this.config.get<string>("ACCESS_CODE_PEPPER");
    if (!pepper) throw new Error("ACCESS_CODE_PEPPER is not configured");
    return createHash("sha256").update(`${pepper}:${value}`).digest("hex");
  }

  private safeEqual(left: string, right: string): boolean {
    const a = Buffer.from(left, "hex");
    const b = Buffer.from(right, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
