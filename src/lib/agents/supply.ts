/** Supply chain sourcing agent: find stock across suppliers, fall back to next-best supplier. */

import { Supplier, SupplyType, Coordinates } from '../types';
import { calculateDistanceKm } from '../geo';

export interface SupplyMatch {
  supplierId: string;
  supplierName: string;
  availableQty: number;
  distanceKm: number;
}

/** Find suppliers with requested stock, sorted by distance, with fallback to next-best. */
export function findBestSupplier(
  supplyType: SupplyType,
  requiredQty: number,
  targetLocation: Coordinates,
  suppliers: Supplier[]
): SupplyMatch | null {
  const activeSuppliers = suppliers.filter((s) => s.active && (s.inventory[supplyType] || 0) > 0);

  if (activeSuppliers.length === 0) {
    return null;
  }

  // Score suppliers by distance and available stock
  const scored = activeSuppliers.map((sup) => {
    const dist = calculateDistanceKm(sup.location, targetLocation);
    const available = sup.inventory[supplyType] || 0;
    return {
      supplierId: sup.id,
      supplierName: sup.name,
      availableQty: available,
      distanceKm: dist,
      score: dist * (available >= requiredQty ? 1 : 1.5), // penalty if insufficient stock
    };
  });

  scored.sort((a, b) => a.score - b.score);

  const best = scored[0];
  if (!best) return null;

  return {
    supplierId: best.supplierId,
    supplierName: best.supplierName,
    availableQty: best.availableQty,
    distanceKm: best.distanceKm,
  };
}
