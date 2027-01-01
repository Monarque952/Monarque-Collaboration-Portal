import assert from "node:assert/strict";
import test from "node:test";
import {
  STATUS_TRANSITION_RULE_VERSION,
  getStatusTransitionRule,
  isFinalDecisionStatus,
  requiresTransitionReason,
} from "../dist/admin/status-transition-rules.js";

test("allows the documented intake transition from received to review", () => {
  const rule = getStatusTransitionRule("RECEIVED", "IN_REVIEW");

  assert.deepEqual(rule, {
    from: "RECEIVED",
    to: "IN_REVIEW",
    allowedRoles: ["REVIEWER", "DECISION_MAKER"],
    requiresReason: false,
    requiresHumanDecision: false,
    version: STATUS_TRANSITION_RULE_VERSION,
  });
});

test("rejects a direct jump from received to a collaboration proposal", () => {
  assert.equal(
    getStatusTransitionRule("RECEIVED", "COLLABORATION_PROPOSED"),
    null,
  );
});

test("marks final decisions and information requests as reasoned transitions", () => {
  assert.equal(isFinalDecisionStatus("COLLABORATION_PROPOSED"), true);
  assert.equal(isFinalDecisionStatus("IN_REVIEW"), false);
  assert.equal(requiresTransitionReason("COLLABORATION_PROPOSED"), true);
  assert.equal(requiresTransitionReason("INFORMATION_REQUESTED"), true);
  assert.equal(requiresTransitionReason("SHORTLISTED"), false);
});
