/** Orchestrate relief agents: event in -> agents -> events out (hazard -> triage -> dispatch -> audit). */

import { SimulationState, ReliefEvent, EventType } from '../types';
import { evaluateAllHazards } from './hazard';
import { generateDispatchPlans } from './dispatcher';
import { auditDispatchPlan } from './auditor';
import { createEvent } from '../events';

/** Run orchestrator agent cycle on state update. Returns generated events. */
export function runAgentOrchestration(state: SimulationState): ReliefEvent[] {
  const events: ReliefEvent[] = [];

  // 1. Evaluate hazards
  const hazardResults = evaluateAllHazards(state);
  for (const h of hazardResults) {
    events.push(
      createEvent(EventType.HAZARD_DETECTED, {
        segmentId: h.segmentId,
        risk: h.risk,
        isBlocked: h.isBlocked,
      })
    );
  }

  // 2. Generate dispatch plans
  const plans = generateDispatchPlans(
    state.shelters,
    state.suppliers,
    state.vehicles,
    state.segments,
    state.hazardPolygons
  );

  for (const plan of plans) {
    const audit = auditDispatchPlan(plan);
    const finalizedPlan = {
      ...plan,
      needsApproval: audit.requiresHumanApproval,
      approved: !audit.requiresHumanApproval,
      status: audit.requiresHumanApproval ? ('PENDING_AUDIT' as const) : ('APPROVED' as const),
    };

    events.push(
      createEvent(EventType.DISPATCH_PROPOSED, {
        plan: finalizedPlan,
        auditReason: audit.reason,
      })
    );
  }

  return events;
}
