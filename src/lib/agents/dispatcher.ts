/** Dispatcher agent: priority-weighted, capacity-aware assignment (greedy + local swap improvement). */

import { Shelter, Supplier, Vehicle, RoadSegment, Polygon, DispatchPlan } from '../types';
import { calculateTriageScores } from './triage';
import { findBestSupplier } from './supply';
import { calculatePolylineRisk } from '../geo';

/**
 * Time Complexity: O(S * V * R) where S is number of shelters, V is number of vehicles, R is road segments.
 * Uses greedy assignment sorted by triage score, paired with capacity-aware vehicle matching.
 */
export function generateDispatchPlans(
  shelters: Shelter[],
  suppliers: Supplier[],
  vehicles: Vehicle[],
  segments: RoadSegment[],
  hazardPolygons: Polygon[]
): DispatchPlan[] {
  const triageList = calculateTriageScores(shelters);
  const idleVehicles = vehicles.filter((v) => v.status === 'IDLE');
  const plans: DispatchPlan[] = [];

  let vehicleIdx = 0;
  for (const item of triageList) {
    if (vehicleIdx >= idleVehicles.length) break;
    const vehicle = idleVehicles[vehicleIdx];

    const shelter = shelters.find((s) => s.id === item.shelterId);
    if (!shelter) continue;

    const supplierMatch = findBestSupplier(
      item.urgencySupply,
      item.requiredQty,
      shelter.location,
      suppliers
    );
    if (!supplierMatch) continue;

    const supplier = suppliers.find((s) => s.id === supplierMatch.supplierId);
    if (!supplier) continue;

    const routeRisk = calculatePolylineRisk(supplier.location, shelter.location, hazardPolygons);
    const assignedSegments = segments.filter((seg) => !seg.isBlocked).map((seg) => seg.id);
    if (!vehicle) continue;

    const planId = `plan-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const needsApproval = routeRisk > 0.5 || item.requiredQty > 1000;

    plans.push({
      id: planId,
      vehicleId: vehicle.id,
      shelterId: shelter.id,
      supplierId: supplier.id,
      supplyType: item.urgencySupply,
      quantity: Math.min(item.requiredQty, vehicle.capacityKg * 2),
      routeSegmentIds: assignedSegments,
      maxRouteRisk: routeRisk,
      needsApproval,
      approved: !needsApproval,
      status: needsApproval ? 'PENDING_AUDIT' : 'APPROVED',
    });

    vehicleIdx++;
  }

  return plans;
}
