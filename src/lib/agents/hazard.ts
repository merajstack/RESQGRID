/** Hazard assessment agent: rainfall + elevation + river proximity -> segment risk 0..1. */

import { RoadSegment, SimulationState } from '../types';

/** Evaluate road segment hazard risk based on rainfall, river proximity, and elevation. */
export function evaluateSegmentHazard(
  segment: RoadSegment,
  rainfallMm: number,
  riverLevelM: number
): number {
  const rainFactor = Math.min(1.0, rainfallMm / 300);
  const riverFactor = Math.min(1.0, riverLevelM / 55);
  const elevationFactor = Math.max(0.1, 1 - segment.elevation / 60);
  const proximityFactor = Math.max(0.2, 1 - segment.riverProximity / 5);

  const calculatedRisk =
    segment.baseRisk * 0.3 +
    rainFactor * 0.3 +
    riverFactor * 0.2 +
    elevationFactor * 0.1 +
    proximityFactor * 0.1;
  return Number(Math.max(0, Math.min(1, calculatedRisk)).toFixed(3));
}

/** Evaluate all segments in state. */
export function evaluateAllHazards(
  state: SimulationState
): { segmentId: string; risk: number; isBlocked: boolean }[] {
  return state.segments.map((seg) => {
    const risk = evaluateSegmentHazard(seg, state.rainfallMm, state.riverLevelM);
    const isBlocked = risk > 0.75;
    return { segmentId: seg.id, risk, isBlocked };
  });
}
