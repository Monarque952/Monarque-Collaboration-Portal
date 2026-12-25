import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_DRAFT_BYTES = 100 * 1024;

@Injectable()
export class DraftsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async save(
    data: Record<string, unknown>,
    remember: boolean,
    existingToken?: string,
  ) {
    if (!remember) {
      if (existingToken) {
        await this.prisma.candidateDraft.deleteMany({
          where: { tokenHash: this.hash(existingToken) },
        });
      }
      return { saved: false } as const;
    }

    const payload = JSON.stringify(data);
    if (Buffer.byteLength(payload, "utf8") > MAX_DRAFT_BYTES) {
      throw new BadRequestException("Le brouillon est trop volumineux");
    }

    const token = existingToken ?? randomBytes(32).toString("base64url");
    const tokenHash = this.hash(token);
    const expiresAt = new Date(Date.now() + DRAFT_TTL_MS);
    const existing = await this.prisma.candidateDraft.findUnique({
      where: { tokenHash },
      select: { id: true },
    });

    if (existing) {
      await this.prisma.candidateDraft.update({
        where: { id: existing.id },
        data: {
          payload: data as Prisma.InputJsonValue,
          expiresAt,
          lastUsedAt: new Date(),
        },
      });
    } else {
      await this.prisma.candidateDraft.create({
        data: {
          tokenHash,
          payload: data as Prisma.InputJsonValue,
          expiresAt,
          lastUsedAt: new Date(),
        },
      });
    }

    return { saved: true, token, expiresAt } as const;
  }

  async get(token?: string) {
    if (!token) return null;
    const draft = await this.prisma.candidateDraft.findUnique({
      where: { tokenHash: this.hash(token) },
      select: { id: true, payload: true, expiresAt: true },
    });
    if (!draft) return null;
    if (draft.expiresAt <= new Date()) {
      await this.prisma.candidateDraft.delete({ where: { id: draft.id } });
      throw new NotFoundException("Brouillon expiré");
    }
    await this.prisma.candidateDraft.update({
      where: { id: draft.id },
      data: { lastUsedAt: new Date() },
    });
    return { data: draft.payload, expiresAt: draft.expiresAt };
  }

  async clear(token?: string) {
    if (token) {
      await this.prisma.candidateDraft.deleteMany({
        where: { tokenHash: this.hash(token) },
      });
    }
    return { cleared: true } as const;
  }

  private hash(value: string): string {
    const pepper = this.config.get<string>("ACCESS_CODE_PEPPER");
    if (!pepper) throw new Error("ACCESS_CODE_PEPPER is not configured");
    return createHash("sha256").update(`${pepper}:${value}`).digest("hex");
  }
}
