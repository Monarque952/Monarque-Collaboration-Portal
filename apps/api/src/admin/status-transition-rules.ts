import { CandidateStatus } from "@prisma/client";

export type TransitionRole = "REVIEWER" | "DECISION_MAKER";

export const STATUS_TRANSITION_RULE_VERSION = "phase-1.v1";

export type StatusTransitionRule = {
  from: CandidateStatus;
  to: CandidateStatus;
  allowedRoles: TransitionRole[];
  requiresReason: boolean;
  requiresHumanDecision: boolean;
  version: string;
};

const FINAL_DECISION_STATUSES = new Set<CandidateStatus>([
  CandidateStatus.NOT_SELECTED,
  CandidateStatus.COLLABORATION_PROPOSED,
  CandidateStatus.ARCHIVED,
]);

const REASON_REQUIRED_STATUSES = new Set<CandidateStatus>([
  CandidateStatus.INFORMATION_REQUESTED,
  CandidateStatus.NOT_SELECTED,
  CandidateStatus.COLLABORATION_PROPOSED,
  CandidateStatus.WITHDRAWN,
  CandidateStatus.ARCHIVED,
]);

const TRANSITIONS: Readonly<
  Record<CandidateStatus, readonly CandidateStatus[]>
> = {
  [CandidateStatus.RECEIVED]: [
    CandidateStatus.IN_REVIEW,
    CandidateStatus.INFORMATION_REQUESTED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.IN_REVIEW]: [
    CandidateStatus.INFORMATION_REQUESTED,
    CandidateStatus.SHORTLISTED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.INFORMATION_REQUESTED]: [
    CandidateStatus.IN_REVIEW,
    CandidateStatus.SHORTLISTED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.SHORTLISTED]: [
    CandidateStatus.EVALUATION_PENDING,
    CandidateStatus.DISCUSSION_REQUESTED,
    CandidateStatus.COLLABORATION_PROPOSED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.EVALUATION_PENDING]: [
    CandidateStatus.EVALUATION,
    CandidateStatus.EVALUATION_IN_PROGRESS,
    CandidateStatus.DISCUSSION_REQUESTED,
    CandidateStatus.COLLABORATION_PROPOSED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.EVALUATION]: [
    CandidateStatus.EVALUATION_IN_PROGRESS,
    CandidateStatus.DISCUSSION_REQUESTED,
    CandidateStatus.COLLABORATION_PROPOSED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.EVALUATION_IN_PROGRESS]: [
    CandidateStatus.DISCUSSION_REQUESTED,
    CandidateStatus.COLLABORATION_PROPOSED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.DISCUSSION_REQUESTED]: [
    CandidateStatus.COLLABORATION_PROPOSED,
    CandidateStatus.TO_RECONTACT,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.COLLABORATION_PROPOSED]: [
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.NOT_SELECTED]: [CandidateStatus.ARCHIVED],
  [CandidateStatus.TO_RECONTACT]: [
    CandidateStatus.IN_REVIEW,
    CandidateStatus.SHORTLISTED,
    CandidateStatus.NOT_SELECTED,
    CandidateStatus.WITHDRAWN,
    CandidateStatus.ARCHIVED,
  ],
  [CandidateStatus.WITHDRAWN]: [CandidateStatus.ARCHIVED],
  [CandidateStatus.ARCHIVED]: [],
};

export function isFinalDecisionStatus(status: CandidateStatus): boolean {
  return FINAL_DECISION_STATUSES.has(status);
}

export function requiresTransitionReason(status: CandidateStatus): boolean {
  return REASON_REQUIRED_STATUSES.has(status);
}

export function getStatusTransitionRule(
  from: CandidateStatus,
  to: CandidateStatus,
): StatusTransitionRule | null {
  if (!TRANSITIONS[from]?.includes(to)) return null;

  const requiresHumanDecision = isFinalDecisionStatus(to);
  return {
    from,
    to,
    allowedRoles: requiresHumanDecision
      ? ["DECISION_MAKER"]
      : ["REVIEWER", "DECISION_MAKER"],
    requiresReason: requiresTransitionReason(to),
    requiresHumanDecision,
    version: STATUS_TRANSITION_RULE_VERSION,
  };
}

export function getAllowedNextStatuses(
  from: CandidateStatus,
): CandidateStatus[] {
  return [...(TRANSITIONS[from] ?? [])];
}
