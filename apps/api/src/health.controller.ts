import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "./prisma/prisma.service";
import { EmailSender } from "./access/email.sender";

@Controller("health")
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly email: EmailSender,
  ) {}

  @Get()
  getHealth(): { status: "ok"; service: string } {
    return { status: "ok", service: "monarque-collaboration-api" };
  }

  @Get("ready")
  async getReadiness(): Promise<{
    status: "ready";
    service: string;
    checks: Record<string, "ok" | "not_configured" | "failed">;
  }> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({
        status: "not_ready",
        service: "monarque-collaboration-api",
        checks: { database: "failed" },
      });
    }

    const smtp = await this.checkSmtp();
    const checks = {
      database: "ok" as const,
      accessCodePepper: this.isConfigured("ACCESS_CODE_PEPPER"),
      driveFolder: this.isConfigured("GOOGLE_DRIVE_CANDIDATE_FILES_FOLDER_ID"),
      smtp,
    };

    const failedChecks = Object.entries(checks).filter(
      ([, value]) => value !== "ok",
    );
    if (failedChecks.length > 0) {
      throw new ServiceUnavailableException({
        status: "not_ready",
        service: "monarque-collaboration-api",
        checks: Object.fromEntries(
          Object.entries(checks).map(([key, value]) => [
            key,
            value === "ok" ? "ok" : value,
          ]),
        ),
      });
    }

    return {
      status: "ready",
      service: "monarque-collaboration-api",
      checks,
    };
  }

  private isConfigured(name: string): "ok" | "not_configured" {
    return this.config.get<string>(name)?.trim() ? "ok" : "not_configured";
  }

  private async checkSmtp(): Promise<"ok" | "not_configured" | "failed"> {
    const configured = [
      "SMTP_HOST",
      "SMTP_USER",
      "SMTP_PASSWORD",
      "SMTP_FROM",
    ].every((name) => this.isConfigured(name) === "ok");
    if (!configured) return "not_configured";

    try {
      await this.email.verify();
      return "ok";
    } catch {
      return "failed";
    }
  }
}
