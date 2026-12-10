/** Deterministic seeded simulator scenario: Godavari flood near Bhadrachalam. */

import { SimulationState, ReliefEvent, EventType, DispatchPlan } from './types';
import {
  GODAVARI_HAZARD_POLYGONS,
  GODAVARI_SEGMENTS,
  GODAVARI_SHELTERS,
  GODAVARI_SUPPLIERS,
  GODAVARI_VEHICLES,
} from './fixtures/godavariScenario';
import { generateDispatchPlans } from './agents/dispatcher';
import { auditDispatchPlan } from './agents/auditor';

/** Generate initial deterministic simulation state with agent-derived approval queue. */
export function createInitialSimulationState(seed: number = 2026): SimulationState {
  const suppliers = structuredClone(GODAVARI_SUPPLIERS);
  const shelters = structuredClone(GODAVARI_SHELTERS);
  const vehicles = structuredClone(GODAVARI_VEHICLES);
  const segments = structuredClone(GODAVARI_SEGMENTS);
  const hazardPolygons = structuredClone(GODAVARI_HAZARD_POLYGONS);

  const proposedPlans = generateDispatchPlans(
    shelters,
    suppliers,
    vehicles,
    segments,
    hazardPolygons
  );
  const derivedApprovalQueue: DispatchPlan[] = proposedPlans
    .map((plan) => {
      const audit = auditDispatchPlan(plan);
      return {
        ...plan,
        needsApproval: audit.requiresHumanApproval,
        approved: !audit.requiresHumanApproval,
        status: audit.requiresHumanApproval ? ('PENDING_AUDIT' as const) : ('APPROVED' as const),
      };
    })
    .filter((plan) => plan.needsApproval);

  const initialEvent: ReliefEvent = {
    id: `evt-${seed}-0`,
    type: EventType.SIMULATION_RESET,
    timestamp: Date.now(),
    payload: { seed, message: 'Initialized Godavari flood scenario near Bhadrachalam' },
  };

  return {
    version: 1,
    timestamp: Date.now(),
    rainfallMm: 120.5,
    riverLevelM: 48.2,
    suppliers,
    shelters,
    vehicles,
    segments,
    hazardPolygons,
    dispatchPlans: [],
    eventLog: [initialEvent],
    approvalQueue: derivedApprovalQueue,
  };
}
