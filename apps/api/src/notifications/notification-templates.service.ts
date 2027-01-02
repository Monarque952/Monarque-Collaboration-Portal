import { Injectable } from "@nestjs/common";

export interface RenderedNotification {
  subject: string;
  body: string;
}

type NotificationPayload = Record<string, unknown>;

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

@Injectable()
export class NotificationTemplatesService {
  render(
    templateKey: string,
    templateVersion: number,
    payload: NotificationPayload,
  ): RenderedNotification {
    if (templateVersion !== 1) {
      throw new Error(
        `Version de template non supportée : ${templateKey}:v${templateVersion}`,
      );
    }

    switch (templateKey) {
      case "official-message":
        return {
          subject: text(payload.subject, "Message MonarQue Group"),
          body: [
            `Référence : ${text(payload.candidateReference)}`,
            "",
            text(payload.body),
            "",
            "Vous pouvez retrouver ce message dans votre espace candidat.",
            text(payload.portalUrl) ? `Accès : ${text(payload.portalUrl)}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        };
      case "information-request":
        return {
          subject: `Action requise — ${text(payload.title, "Information complémentaire")}`,
          body: [
            `Référence : ${text(payload.candidateReference)}`,
            "",
            text(payload.candidateMessage),
            text(payload.dueAt) ? `Échéance : ${text(payload.dueAt)}` : "",
            "",
            "Connectez-vous à votre espace candidat pour répondre à cette demande.",
            text(payload.portalUrl) ? `Accès : ${text(payload.portalUrl)}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        };
      case "information-reminder":
        return {
          subject: `Rappel — ${text(payload.title, "information complémentaire")}`,
          body: [
            `Référence : ${text(payload.candidateReference)}`,
            "",
            "Un rappel est envoyé concernant une demande d’information complémentaire.",
            text(payload.reminderMessage),
            text(payload.dueAt) ? `Échéance : ${text(payload.dueAt)}` : "",
            "",
            "Connectez-vous à votre espace candidat pour répondre.",
            text(payload.portalUrl) ? `Accès : ${text(payload.portalUrl)}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        };
      case "candidate-status":
        return {
          subject: text(payload.subject, "Mise à jour de votre candidature"),
          body: [
            `Référence : ${text(payload.candidateReference)}`,
            "",
            text(payload.body),
            "",
            "Vous pouvez suivre votre dossier dans votre espace candidat.",
            text(payload.portalUrl) ? `Accès : ${text(payload.portalUrl)}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        };
      case "application-received":
        return {
          subject: "Votre candidature MonarQue Collaboration a été reçue",
          body: [
            `Référence : ${text(payload.candidateReference)}`,
            "",
            "Votre candidature a bien été reçue.",
            "Conservez cette référence pour suivre votre dossier.",
            text(payload.portalUrl) ? `Accès : ${text(payload.portalUrl)}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        };
      case "application-internal":
        return {
          subject: `Nouvelle candidature ${text(payload.candidateReference)} — ${text(payload.applicantName)}`,
          body: text(payload.body),
        };
      default:
        throw new Error(`Template de notification inconnu : ${templateKey}`);
    }
  }
}
