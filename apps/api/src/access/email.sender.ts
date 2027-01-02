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

export interface ApplicationNotificationEmail {
  candidateReference: string;
  receivedAt: Date;
  applicantName: string;
  applicantEmail: string;
  profileType: string;
  applicationType: string;
  orientation: string;
  expertiseDetails?: string;
  secondaryOrientations?: string[];
  city?: string;
  currentRole?: string;
  declaredLevel?: string;
  availability?: string;
  collaborationMode?: string;
  collaborationType?: string;
  summary: string;
  portalUrl?: string;
}

export interface MessageEmail {
  recipient: string;
  subject: string;
  body: string;
}

export type NotificationEmail = MessageEmail;

export interface InformationRequestEmail {
  recipient: string;
  candidateReference: string;
  title: string;
  candidateMessage: string;
  dueAt?: Date | null;
  reminderMessage?: string;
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

  async sendApplicationNotification(
    message: ApplicationNotificationEmail,
  ): Promise<void> {
    const transporter = this.getTransporter();
    const from = this.config.get<string>("SMTP_FROM");
    if (!from) {
      throw new ServiceUnavailableException("SMTP_FROM is not configured");
    }

    const recipients = this.getInternalNotificationRecipients();
    if (recipients.length === 0) {
      throw new ServiceUnavailableException(
        "INTERNAL_NOTIFICATION_RECIPIENTS is not configured",
      );
    }

    const lines = [
      "Une nouvelle candidature a été reçue sur le portail MonarQue Group.",
      "",
      `Référence : ${message.candidateReference}`,
      `Date de réception : ${message.receivedAt.toISOString()}`,
      `Candidat : ${message.applicantName}`,
      `E-mail : ${message.applicantEmail}`,
      `Type de profil : ${message.profileType}`,
      `Type de démarche : ${message.applicationType}`,
      `Orientation principale : ${message.orientation}`,
      ...(message.secondaryOrientations?.length
        ? [
            `Orientations secondaires : ${message.secondaryOrientations.join(", ")}`,
          ]
        : []),
      ...(message.expertiseDetails
        ? [`Précisions sur l’expertise : ${message.expertiseDetails}`]
        : []),
      ...(message.city ? [`Ville : ${message.city}`] : []),
      ...(message.currentRole ? [`Rôle actuel : ${message.currentRole}`] : []),
      ...(message.declaredLevel
        ? [`Niveau déclaré : ${message.declaredLevel}`]
        : []),
      ...(message.availability
        ? [`Disponibilité : ${message.availability}`]
        : []),
      ...(message.collaborationMode
        ? [`Mode de collaboration : ${message.collaborationMode}`]
        : []),
      ...(message.collaborationType
        ? [`Type de collaboration : ${message.collaborationType}`]
        : []),
      "",
      "Présentation :",
      message.summary,
      "",
      ...(message.portalUrl
        ? [`Accéder à l’espace interne : ${message.portalUrl}`]
        : []),
      "Les pièces jointes, consentements, coordonnées secondaires et notes internes ne sont pas inclus dans cette notification.",
    ];

    await transporter.sendMail({
      from,
      to: recipients,
      subject: `Nouvelle candidature ${message.candidateReference} — ${message.applicantName}`,
      text: lines.join("\n"),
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

  async sendNotification(message: NotificationEmail): Promise<void> {
    await this.sendMessage(message);
  }

  async sendInformationRequest(
    message: InformationRequestEmail,
  ): Promise<void> {
    const transporter = this.getTransporter();
    const from = this.config.get<string>("SMTP_FROM");
    if (!from)
      throw new ServiceUnavailableException("SMTP_FROM is not configured");
    const lines = [
      `Référence : ${message.candidateReference}`,
      "",
      `Une information complémentaire est demandée : ${message.title}`,
      "",
      message.candidateMessage,
      ...(message.reminderMessage ? ["", message.reminderMessage] : []),
      ...(message.dueAt
        ? ["", `Échéance : ${message.dueAt.toISOString()}`]
        : []),
      "",
      "Connectez-vous à votre espace candidat pour répondre à cette demande.",
    ];
    await transporter.sendMail({
      from,
      to: message.recipient,
      subject: `Action requise — ${message.title}`,
      text: lines.join("\n"),
    });
  }

  async verify(): Promise<void> {
    await this.getTransporter().verify();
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

  getInternalNotificationRecipients(): string[] {
    return (this.config.get<string>("INTERNAL_NOTIFICATION_RECIPIENTS") ?? "")
      .split(",")
      .map((recipient) => recipient.trim().toLowerCase())
      .filter(Boolean);
  }
}
