import { CandidateStatus } from "@prisma/client";

export const NOTIFIABLE_CANDIDATE_STATUSES = new Set<CandidateStatus>([
  "INFORMATION_REQUESTED",
  "SHORTLISTED",
  "EVALUATION_PENDING",
  "EVALUATION_IN_PROGRESS",
  "DISCUSSION_REQUESTED",
  "COLLABORATION_PROPOSED",
  "NOT_SELECTED",
  "TO_RECONTACT",
]);

export function isNotifiableCandidateStatus(status: CandidateStatus): boolean {
  return NOTIFIABLE_CANDIDATE_STATUSES.has(status);
}

export function candidateStatusMessage(status: CandidateStatus) {
  const messages: Partial<
    Record<CandidateStatus, { subject: string; body: string }>
  > = {
    INFORMATION_REQUESTED: {
      subject: "Une précision est nécessaire pour votre candidature",
      body: "Notre équipe souhaite obtenir des informations complémentaires. Consultez votre espace candidat pour voir la demande et y répondre.",
    },
    SHORTLISTED: {
      subject: "Votre candidature poursuit son parcours",
      body: "Votre candidature a été retenue pour une analyse approfondie. Nous reviendrons vers vous si une prochaine étape est nécessaire.",
    },
    EVALUATION_PENDING: {
      subject: "Une évaluation va être organisée",
      body: "Votre candidature entre dans une étape d’évaluation. Les instructions vous seront communiquées dans votre espace candidat.",
    },
    EVALUATION_IN_PROGRESS: {
      subject: "Votre candidature est en cours d’évaluation",
      body: "L’évaluation de votre candidature est en cours. Merci de consulter votre espace candidat pour suivre les prochaines étapes.",
    },
    DISCUSSION_REQUESTED: {
      subject: "Un échange est souhaité au sujet de votre candidature",
      body: "Nous souhaitons poursuivre l’échange avec vous. Consultez votre espace candidat pour prendre connaissance des prochaines informations.",
    },
    COLLABORATION_PROPOSED: {
      subject: "Une proposition de collaboration est disponible",
      body: "Une proposition de collaboration est disponible pour votre candidature. Consultez votre espace candidat pour en prendre connaissance.",
    },
    NOT_SELECTED: {
      subject: "Mise à jour de votre candidature",
      body: "Après examen, nous ne donnerons pas suite à votre candidature pour cette démarche. Nous vous remercions pour l’intérêt porté à MonarQue Group.",
    },
    TO_RECONTACT: {
      subject: "Votre candidature sera recontactée ultérieurement",
      body: "Votre candidature est conservée pour un prochain échange pertinent. Nous vous recontacterons si une opportunité correspondant à votre profil se présente.",
    },
  };
  return (
    messages[status] ?? {
      subject: "Mise à jour de votre candidature",
      body: "Une mise à jour est disponible dans votre espace candidat.",
    }
  );
}
