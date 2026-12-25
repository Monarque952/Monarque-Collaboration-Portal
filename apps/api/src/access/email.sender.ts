import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import nodemailer, { Transporter } from "nodemailer";

export interface AccessCodeEmail {
  recipient: string;
  candidateReference: string;
  code: string;
  expiresAt: Date;
}

export interface ApplicationReceivedEmail {
  recipient: string;
  candidateReference: string;
  receivedAt: Date;
}

export interface MessageEmail {
  recipient: string;
  subject: string;
  body: string;
}

@Injectable()
export class EmailSender {
  private transporter?: Transporter;

  constructor(private readonly config: ConfigService) {}

  async sendAccessCode(message: AccessCodeEmail): Promise<void> {
    const transporter = this.getTransporter();
    const from = this.config.get<string>("SMTP_FROM");
    if (!from) {
      throw new ServiceUnavailableException("SMTP_FROM is not configured");
    }

    await transporter.sendMail({
      from,
      to: message.recipient,
      subject: "Votre code d’accès MonarQue Collaboration",
      text: [
        `Référence : ${message.candidateReference}`,
        "",
        `Votre code d’accès est : ${message.code}`,
        `Il expire le ${message.expiresAt.toISOString()}.`,
        "",
        "Ce code est personnel. Ne le partagez avec personne.",
      ].join("\n"),
    });
  }

  async sendApplicationReceived(
    message: ApplicationReceivedEmail,
  ): Promise<void> {
    const transporter = this.getTransporter();
    const from = this.config.get<string>("SMTP_FROM");
    if (!from) {
      throw new ServiceUnavailableException("SMTP_FROM is not configured");
    }

    await transporter.sendMail({
      from,
      to: message.recipient,
      subject: "Votre candidature MonarQue Collaboration a été reçue",
      text: [
        `Référence : ${message.candidateReference}`,
        "",
        "Votre candidature a bien été reçue.",
        `Date de réception : ${message.receivedAt.toISOString()}.`,
        "",
        "Conservez cette référence pour suivre votre dossier.",
      ].join("\n"),
    });
  }

  async sendMessage(message: MessageEmail): Promise<void> {
    const transporter = this.getTransporter();
    const from = this.config.get<string>("SMTP_FROM");
    if (!from)
      throw new ServiceUnavailableException("SMTP_FROM is not configured");
    await transporter.sendMail({
      from,
      to: message.recipient,
      subject: message.subject,
      text: message.body,
    });
  }

  private getTransporter(): Transporter {
    if (this.transporter) return this.transporter;

    const host = this.config.get<string>("SMTP_HOST");
    const port = Number(this.config.get<string>("SMTP_PORT") ?? 587);
    const secure = this.config.get<string>("SMTP_SECURE") === "true";
    const user = this.config.get<string>("SMTP_USER");
    const password = this.config.get<string>("SMTP_PASSWORD");
    if (!host || !user || !password) {
      throw new ServiceUnavailableException(
        "SMTP credentials are not configured",
      );
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass: password },
    });
    return this.transporter;
  }
}
