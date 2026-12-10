/** Pure deterministic reducer for Relief Swarm state transitions. */

import { SimulationState, ReliefEvent, EventType, DispatchPlan } from './types';
import { createInitialSimulationState } from './simulator';
import { appendEvent } from './events';

/** Pure state transition function: (state, event) -> newState. Deterministic. */
export function simulationReducer(state: SimulationState, event: ReliefEvent): SimulationState {
  const nextLog = appendEvent(state.eventLog, event);

  switch (event.type) {
    case EventType.SIMULATION_RESET: {
      const seed = typeof event.payload['seed'] === 'number' ? event.payload['seed'] : 2026;
      return createInitialSimulationState(seed);
    }

    case EventType.RAINFALL_UPDATE: {
      const rainfallMm = Number(event.payload.rainfallMm) || state.rainfallMm;
      const riverLevelM = Number(event.payload.riverLevelM) || state.riverLevelM;
      return {
        ...state,
        timestamp: event.timestamp,
        rainfallMm,
        riverLevelM,
        eventLog: nextLog,
      };
    }

    case EventType.HAZARD_DETECTED: {
      const updatedSegments = state.segments.map((seg) => {
        if (seg.id === event.payload.segmentId) {
          return {
            ...seg,
            currentRisk:
              typeof event.payload['risk'] === 'number' ? event.payload['risk'] : seg.currentRisk,
            isBlocked: Boolean(event.payload['isBlocked']),
          };
        }
        return seg;
      });
      return {
        ...state,
        timestamp: event.timestamp,
        segments: updatedSegments,
        eventLog: nextLog,
      };
    }

    case EventType.DISPATCH_PROPOSED: {
      const plan = event.payload.plan as DispatchPlan;
      if (!plan) return state;

      const needsApproval = plan.needsApproval;
      const updatedPlans = [...state.dispatchPlans, plan];
      const updatedApprovalQueue = needsApproval
        ? [...state.approvalQueue, plan]
        : state.approvalQueue;

      return {
        ...state,
        timestamp: event.timestamp,
        dispatchPlans: updatedPlans,
        approvalQueue: updatedApprovalQueue,
        eventLog: nextLog,
      };
    }

    case EventType.HUMAN_APPROVAL: {
      const planId = event.payload.planId;
      const approved = Boolean(event.payload.approved);

      const updatedPlans = state.dispatchPlans.map((p) => {
        if (p.id === planId) {
          return {
            ...p,
            approved,
            status: approved ? ('APPROVED' as const) : ('REJECTED' as const),
          };
        }
        return p;
      });

      const updatedApprovalQueue = state.approvalQueue.filter((p) => p.id !== planId);

      // If approved, deduct inventory and update vehicle
      let updatedSuppliers = state.suppliers;
      let updatedVehicles = state.vehicles;

      if (approved) {
        const plan =
          state.dispatchPlans.find((p) => p.id === planId) ||
          state.approvalQueue.find((p) => p.id === planId);
        if (plan) {
          updatedSuppliers = state.suppliers.map((sup) => {
            if (sup.id === plan.supplierId) {
              const currentStock = sup.inventory[plan.supplyType] || 0;
              return {
                ...sup,
                inventory: {
                  ...sup.inventory,
                  [plan.supplyType]: Math.max(0, currentStock - plan.quantity),
                },
              };
            }
            return sup;
          });

          updatedVehicles = state.vehicles.map((veh) => {
            if (veh.id === plan.vehicleId) {
              return {
                ...veh,
                status: 'EN_ROUTE' as const,
                currentMissionId: plan.id,
                currentLoadKg: plan.quantity * 0.5, // approximate weight conversion
              };
            }
            return veh;
          });
        }
      }

      return {
        ...state,
        timestamp: event.timestamp,
        dispatchPlans: updatedPlans,
        approvalQueue: updatedApprovalQueue,
        suppliers: updatedSuppliers,
        vehicles: updatedVehicles,
        eventLog: nextLog,
      };
    }

    case EventType.MISSION_COMPLETED: {
      const planId = event.payload.planId;
      const updatedPlans = state.dispatchPlans.map((p) => {
        if (p.id === planId) {
          return { ...p, status: 'COMPLETED' as const };
        }
        return p;
      });

      const plan = state.dispatchPlans.find((p) => p.id === planId);
      let updatedVehicles = state.vehicles;
      let updatedShelters = state.shelters;

      if (plan) {
        updatedVehicles = state.vehicles.map((veh) => {
          if (veh.id === plan.vehicleId) {
            const { currentMissionId: _removed, ...rest } = veh;
            return { ...rest, status: 'IDLE' as const, currentLoadKg: 0 };
          }
          return veh;
        });

        updatedShelters = state.shelters.map((shelter) => {
          if (shelter.id === plan.shelterId) {
            const currentNeed = shelter.needs[plan.supplyType] || 0;
            const remainingNeeds = {
              ...shelter.needs,
              [plan.supplyType]: Math.max(0, currentNeed - plan.quantity),
            };
            const allFulfilled = Object.values(remainingNeeds).every((val) => val <= 0);
            return {
              ...shelter,
              needs: remainingNeeds,
              status: allFulfilled ? ('DELIVERED' as const) : ('DISPATCHED' as const),
            };
          }
          return shelter;
        });
      }

      return {
        ...state,
        timestamp: event.timestamp,
        dispatchPlans: updatedPlans,
        vehicles: updatedVehicles,
        shelters: updatedShelters,
        eventLog: nextLog,
      };
    }

    default:
      return {
        ...state,
        timestamp: event.timestamp,
        eventLog: nextLog,
      };
  }
}
