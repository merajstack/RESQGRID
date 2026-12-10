/** Triage agent: medical > water > food > shelter, weighted by people count and priority. */

import { Shelter, Priority, SupplyType } from '../types';

const PRIORITY_WEIGHTS: Record<Priority, number> = {
  [Priority.CRITICAL]: 4.0,
  [Priority.HIGH]: 3.0,
  [Priority.MEDIUM]: 2.0,
  [Priority.LOW]: 1.0,
};

const SUPPLY_URGENCY_WEIGHTS: Record<SupplyType, number> = {
  [SupplyType.MEDICAL]: 4,
  [SupplyType.WATER]: 3,
  [SupplyType.FOOD]: 2,
  [SupplyType.SHELTER]: 1,
};

export interface TriageScore {
  shelterId: string;
  shelterName: string;
  score: number;
  urgencySupply: SupplyType;
  requiredQty: number;
}

/** Score and sort shelters by triage priority (medical > water > food > shelter, weighted by people count). */
export function calculateTriageScores(shelters: Shelter[]): TriageScore[] {
  const scores: TriageScore[] = [];

  for (const shelter of shelters) {
    if (shelter.status === 'DELIVERED') continue;

    const baseWeight = PRIORITY_WEIGHTS[shelter.priority] * Math.log10(shelter.peopleCount + 10);

    // Find most urgent supply need
    let mostUrgentSupply = SupplyType.MEDICAL;
    let maxNeedScore = -1;
    let requiredQty = 0;

    for (const [sType, qty] of Object.entries(shelter.needs) as [SupplyType, number][]) {
      if (qty <= 0) continue;
      const urgency = SUPPLY_URGENCY_WEIGHTS[sType] || 1;
      const needScore = qty * urgency;
      if (needScore > maxNeedScore) {
        maxNeedScore = needScore;
        mostUrgentSupply = sType;
        requiredQty = qty;
      }
    }

    if (requiredQty > 0) {
      scores.push({
        shelterId: shelter.id,
        shelterName: shelter.name,
        score: baseWeight * (SUPPLY_URGENCY_WEIGHTS[mostUrgentSupply] || 1),
        urgencySupply: mostUrgentSupply,
        requiredQty,
      });
    }
  }

  scores.sort((a, b) => b.score - a.score);
  return scores;
}
