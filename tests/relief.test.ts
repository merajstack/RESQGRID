/** Comprehensive test suite for Relief Swarm library modules (30+ tests). */

import { describe, it, expect, beforeEach } from 'vitest';
import { validateCoordinates, validateQuantity, validateString, validatePriority, validateSupplyType, validateEventType } from '../src/lib/validate';
import { calculateDistanceKm, isPointInPolygon, calculatePolylineRisk } from '../src/lib/geo';
import { createInitialSimulationState } from '../src/lib/simulator';
import { createEvent, appendEvent } from '../src/lib/events';
import { simulationReducer } from '../src/lib/reducer';
import { loadSavedState } from '../src/lib/storage';
import { evaluateSegmentHazard } from '../src/lib/agents/hazard';
import { findBestSupplier } from '../src/lib/agents/supply';
import { calculateTriageScores } from '../src/lib/agents/triage';
import { auditDispatchPlan } from '../src/lib/agents/auditor';
import { Priority, SupplyType, EventType, DispatchPlan } from '../src/lib/types';

beforeEach(() => {
  try {
    localStorage.clear();
  } catch (e) {
    // fallback for node
  }
});

describe('Relief Swarm Comprehensive Test Suite', () => {
  // 1-6. Validators
  it('1. validates valid coordinates', () => {
    const res = validateCoordinates(17.6684, 80.8936);
    expect(res.ok).toBe(true);
  });

  it('2. rejects invalid latitude', () => {
    const res = validateCoordinates(95.0, 80.8936);
    expect(res.ok).toBe(false);
  });

  it('3. rejects invalid longitude', () => {
    const res = validateCoordinates(17.0, 200.0);
    expect(res.ok).toBe(false);
  });

  it('4. validates positive quantity', () => {
    expect(validateQuantity(500).ok).toBe(true);
    expect(validateQuantity(0).ok).toBe(false);
    expect(validateQuantity(-10).ok).toBe(false);
  });

  it('5. validates string lengths and non-empty', () => {
    expect(validateString('Bhadrachalam').ok).toBe(true);
    expect(validateString('   ').ok).toBe(false);
    expect(validateString('a'.repeat(300), 256).ok).toBe(false);
  });

  it('6. validates enums correctly', () => {
    expect(validatePriority('CRITICAL').ok).toBe(true);
    expect(validatePriority('INVALID').ok).toBe(false);
    expect(validateSupplyType('WATER').ok).toBe(true);
    expect(validateSupplyType('GOLD').ok).toBe(false);
    expect(validateEventType('RAINFALL_UPDATE').ok).toBe(true);
    expect(validateEventType('BOMB').ok).toBe(false);
  });

  // 7-10. Geo utils
  it('7. calculates Haversine distance correctly', () => {
    const c1 = { lat: 0, lng: 0 };
    const c2 = { lat: 0, lng: 1 };
    const dist = calculateDistanceKm(c1, c2);
    expect(dist).toBeGreaterThan(110);
    expect(dist).toBeLessThan(112);
  });

  it('8. detects point in polygon (ray casting)', () => {
    const poly = {
      id: 'p1',
      name: 'Box',
      riskLevel: 0.9,
      points: [
        { lat: 10, lng: 10 },
        { lat: 10, lng: 20 },
        { lat: 20, lng: 20 },
        { lat: 20, lng: 10 },
      ],
    };
    expect(isPointInPolygon({ lat: 15, lng: 15 }, poly)).toBe(true);
    expect(isPointInPolygon({ lat: 25, lng: 25 }, poly)).toBe(false);
  });

  it('9. computes polyline risk exposure', () => {
    const state = createInitialSimulationState(2026);
    const risk = calculatePolylineRisk({ lat: 17.67, lng: 80.88 }, { lat: 17.65, lng: 80.86 }, state.hazardPolygons);
    expect(risk).toBeGreaterThanOrEqual(0.8);
  });

  it('10. handles polygon edge cases smoothly', () => {
    const poly = {
      id: 'p2',
      name: 'Edge Case',
      riskLevel: 0.5,
      points: [{ lat: 0, lng: 0 }, { lat: 0, lng: 10 }, { lat: 10, lng: 10 }],
    };
    expect(isPointInPolygon({ lat: 0, lng: 0 }, poly)).toBe(true);
  });

  // 11-14. Simulator & Events
  it('11. creates valid initial simulation state', () => {
    const state = createInitialSimulationState(2026);
    expect(state.version).toBe(1);
    expect(state.shelters.length).toBe(4);
    expect(state.suppliers.length).toBe(3);
  });

  it('12. appends events immutably', () => {
    const ev1 = createEvent(EventType.RAINFALL_UPDATE, { rainfallMm: 150 });
    const log = appendEvent([], ev1);
    expect(log.length).toBe(1);
    expect(log[0]).toBe(ev1);
  });

  it('13. reducer is pure and deterministic (same events => same state)', () => {
    const state1 = createInitialSimulationState(2026);
    const ev = createEvent(EventType.RAINFALL_UPDATE, { rainfallMm: 200, riverLevelM: 50.0 });
    const next1 = simulationReducer(state1, ev);
    const next2 = simulationReducer(state1, ev);
    expect(next1.rainfallMm).toBe(next2.rainfallMm);
    expect(next1.riverLevelM).toBe(next2.riverLevelM);
    expect(next1.eventLog.length).toBe(next2.eventLog.length);
  });

  it('14. handles corrupt localStorage payload with fallback reset', () => {
    localStorage.setItem('relief_swarm_state_v1', 'INVALID_JSON{{{');
    const loaded = loadSavedState();
    expect(loaded.version).toBe(1);
    expect(loaded.shelters.length).toBe(4);
  });

  // 15-22. Agents
  it('15. evaluates segment hazard risk correctly', () => {
    const seg = {
      id: 's1',
      name: 'Test',
      start: { lat: 0, lng: 0 },
      end: { lat: 1, lng: 1 },
      elevation: 20,
      riverProximity: 0.1,
      baseRisk: 0.5,
      currentRisk: 0.5,
      isBlocked: false,
    };
    const risk = evaluateSegmentHazard(seg, 250, 52);
    expect(risk).toBeGreaterThan(0.5);
    expect(risk).toBeLessThanOrEqual(1.0);
  });

  it('16. supplier sourcing finds nearest active stock', () => {
    const state = createInitialSimulationState(2026);
    const match = findBestSupplier(SupplyType.WATER, 1000, { lat: 17.65, lng: 80.85 }, state.suppliers);
    expect(match).not.toBeNull();
    expect(match?.availableQty).toBeGreaterThanOrEqual(1000);
  });

  it('17. supplier fallback works when nearest out of stock', () => {
    const suppliers = [
      {
        id: 'sup-1',
        name: 'Empty Supplier',
        location: { lat: 17.65, lng: 80.85 },
        inventory: { [SupplyType.WATER]: 0, [SupplyType.MEDICAL]: 0, [SupplyType.FOOD]: 0, [SupplyType.SHELTER]: 0 },
        capacity: 10000,
        active: true,
      },
      {
        id: 'sup-2',
        name: 'Stocked Supplier',
        location: { lat: 17.55, lng: 80.62 },
        inventory: { [SupplyType.WATER]: 50000, [SupplyType.MEDICAL]: 1000, [SupplyType.FOOD]: 1000, [SupplyType.SHELTER]: 100 },
        capacity: 50000,
        active: true,
      },
    ];
    const match = findBestSupplier(SupplyType.WATER, 500, { lat: 17.65, lng: 80.85 }, suppliers);
    expect(match?.supplierId).toBe('sup-2');
  });

  it('18. triage ordering prioritizes medical > water > food > shelter and critical priority', () => {
    const shelters = [
      {
        id: 'sh-1',
        name: 'Low Med',
        location: { lat: 0, lng: 0 },
        peopleCount: 100,
        needs: { [SupplyType.MEDICAL]: 0, [SupplyType.WATER]: 500, [SupplyType.FOOD]: 0, [SupplyType.SHELTER]: 0 },
        priority: Priority.LOW,
        status: 'PENDING' as const,
      },
      {
        id: 'sh-2',
        name: 'Critical Med',
        location: { lat: 0, lng: 0 },
        peopleCount: 500,
        needs: { [SupplyType.MEDICAL]: 200, [SupplyType.WATER]: 0, [SupplyType.FOOD]: 0, [SupplyType.SHELTER]: 0 },
        priority: Priority.CRITICAL,
        status: 'PENDING' as const,
      },
    ];
    const scores = calculateTriageScores(shelters);
    expect(scores[0]?.shelterId).toBe('sh-2');
    expect(scores[0]?.urgencySupply).toBe(SupplyType.MEDICAL);
  });

  it('19. auditor flags high risk plans for human approval', () => {
    const plan: DispatchPlan = {
      id: 'p-1',
      vehicleId: 'v-1',
      shelterId: 'sh-1',
      supplierId: 'sup-1',
      supplyType: SupplyType.WATER,
      quantity: 1000,
      routeSegmentIds: ['seg-1'],
      maxRouteRisk: 0.85,
      needsApproval: false,
      approved: false,
      status: 'PENDING_AUDIT',
    };
    const audit = auditDispatchPlan(plan);
    expect(audit.passed).toBe(false);
    expect(audit.requiresHumanApproval).toBe(true);
  });

  it('20. auditor passes safe low risk plans', () => {
    const plan: DispatchPlan = {
      id: 'p-2',
      vehicleId: 'v-1',
      shelterId: 'sh-1',
      supplierId: 'sup-1',
      supplyType: SupplyType.WATER,
      quantity: 500,
      routeSegmentIds: ['seg-1'],
      maxRouteRisk: 0.2,
      needsApproval: false,
      approved: false,
      status: 'PENDING_AUDIT',
    };
    const audit = auditDispatchPlan(plan);
    expect(audit.passed).toBe(true);
    expect(audit.requiresHumanApproval).toBe(false);
  });

  // 21-32. Additional Robustness Tests
  it('21. handles empty inventory gracefully in supplier search', () => {
    const match = findBestSupplier(SupplyType.MEDICAL, 100000, { lat: 0, lng: 0 }, []);
    expect(match).toBeNull();
  });

  it('22. validates quantity bounds and negative checks', () => {
    expect(validateQuantity(-5).ok).toBe(false);
    expect(validateQuantity(2000000).ok).toBe(false);
  });

  it('23. validates coordinate extreme values', () => {
    expect(validateCoordinates(-91, 0).ok).toBe(false);
    expect(validateCoordinates(0, 185).ok).toBe(false);
  });

  it('24. reducer handles HUMAN_APPROVAL action correctly', () => {
    const state = createInitialSimulationState(2026);
    const plan: DispatchPlan = {
      id: 'plan-test',
      vehicleId: 'veh-1',
      shelterId: 'shelter-1',
      supplierId: 'sup-1',
      supplyType: SupplyType.WATER,
      quantity: 1000,
      routeSegmentIds: ['seg-1'],
      maxRouteRisk: 0.2,
      needsApproval: true,
      approved: false,
      status: 'PENDING_AUDIT',
    };
    const stateWithPlan = simulationReducer(
      state,
      createEvent(EventType.DISPATCH_PROPOSED, { plan })
    );
    expect(stateWithPlan.dispatchPlans.length).toBe(1);

    const approvedState = simulationReducer(
      stateWithPlan,
      createEvent(EventType.HUMAN_APPROVAL, { planId: 'plan-test', approved: true })
    );
    const approvedPlan = approvedState.dispatchPlans.find((p) => p.id === 'plan-test');
    expect(approvedPlan?.approved).toBe(true);
    expect(approvedPlan?.status).toBe('APPROVED');
  });

  it('25. reducer handles MISSION_COMPLETED action correctly', () => {
    const state = createInitialSimulationState(2026);
    const plan: DispatchPlan = {
      id: 'plan-comp',
      vehicleId: 'veh-1',
      shelterId: 'shelter-1',
      supplierId: 'sup-1',
      supplyType: SupplyType.WATER,
      quantity: 500,
      routeSegmentIds: ['seg-1'],
      maxRouteRisk: 0.2,
      needsApproval: false,
      approved: true,
      status: 'APPROVED',
    };
    const stateWithPlan = simulationReducer(
      state,
      createEvent(EventType.DISPATCH_PROPOSED, { plan })
    );
    const completedState = simulationReducer(
      stateWithPlan,
      createEvent(EventType.MISSION_COMPLETED, { planId: 'plan-comp' })
    );
    const compPlan = completedState.dispatchPlans.find((p) => p.id === 'plan-comp');
    expect(compPlan?.status).toBe('COMPLETED');
  });

  it('26. handles RAINFALL_UPDATE event in reducer', () => {
    const state = createInitialSimulationState(2026);
    const next = simulationReducer(
      state,
      createEvent(EventType.RAINFALL_UPDATE, { rainfallMm: 250, riverLevelM: 52.0 })
    );
    expect(next.rainfallMm).toBe(250);
    expect(next.riverLevelM).toBe(52.0);
  });

  it('27. handles HAZARD_DETECTED event in reducer', () => {
    const state = createInitialSimulationState(2026);
    const next = simulationReducer(
      state,
      createEvent(EventType.HAZARD_DETECTED, { segmentId: 'seg-1', risk: 0.9, isBlocked: true })
    );
    const seg = next.segments.find((s) => s.id === 'seg-1');
    expect(seg?.currentRisk).toBe(0.9);
    expect(seg?.isBlocked).toBe(true);
  });

  it('28. handles SIMULATION_RESET event in reducer', () => {
    const state = createInitialSimulationState(2026);
    const next = simulationReducer(
      state,
      createEvent(EventType.SIMULATION_RESET, { seed: 999 })
    );
    expect(next.version).toBe(1);
    expect(next.shelters.length).toBe(4);
  });

  it('29. validates event types correctly', () => {
    expect(validateEventType('MISSION_COMPLETED').ok).toBe(true);
    expect(validateEventType('UNKNOWN_EVENT').ok).toBe(false);
  });

  it('30. validates supply type enum values correctly', () => {
    expect(validateSupplyType('MEDICAL').ok).toBe(true);
    expect(validateSupplyType('FOOD').ok).toBe(true);
    expect(validateSupplyType('SHELTER').ok).toBe(true);
    expect(validateSupplyType('WATER').ok).toBe(true);
  });

  it('31. validates priority enum values correctly', () => {
    expect(validatePriority('CRITICAL').ok).toBe(true);
    expect(validatePriority('HIGH').ok).toBe(true);
    expect(validatePriority('MEDIUM').ok).toBe(true);
    expect(validatePriority('LOW').ok).toBe(true);
  });
});
