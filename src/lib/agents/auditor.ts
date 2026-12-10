/** Auditor agent: rule-based safety gate; plans above risk threshold need human approval. */

import { DispatchPlan } from '../types';

const RISK_THRESHOLD = 0.5;

export interface AuditResult {
  planId: string;
  passed: boolean;
  reason: string;
  requiresHumanApproval: boolean;
}

/** Evaluate dispatch plan against safety and risk rules. */
export function auditDispatchPlan(plan: DispatchPlan): AuditResult {
  if (plan.maxRouteRisk > RISK_THRESHOLD) {
    return {
      planId: plan.id,
      passed: false,
      reason: `Route risk (${plan.maxRouteRisk.toFixed(2)}) exceeds safety threshold (${RISK_THRESHOLD}).`,
      requiresHumanApproval: true,
    };
  }

  if (plan.quantity > 5000) {
    return {
      planId: plan.id,
      passed: false,
      reason: `High quantity cargo (${plan.quantity} kg) requires secondary verification.`,
      requiresHumanApproval: true,
    };
  }

  return {
    planId: plan.id,
    passed: true,
    reason: 'Passed automated safety audit.',
    requiresHumanApproval: false,
  };
}
