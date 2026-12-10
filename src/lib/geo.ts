/** Geographic utility functions: Haversine distance, Ray casting point-in-polygon, polyline risk. */

import { Coordinates, Polygon } from './types';

const EARTH_RADIUS_KM = 6371;

/** Calculate Haversine distance between two coordinates in kilometers. */
export function calculateDistanceKm(c1: Coordinates, c2: Coordinates): number {
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLng = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/** Ray casting algorithm for point-in-polygon test. */
export function isPointInPolygon(point: Coordinates, polygon: Polygon): boolean {
  const pts = polygon.points;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const pi = pts[i];
    const pj = pts[j];
    if (!pi || !pj) continue;
    const xi = pi.lng;
    const yi = pi.lat;
    const xj = pj.lng;
    const yj = pj.lat;

    const intersect =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;
    if (intersect) {
      inside = !inside;
    }
  }
  return inside;
}

/** Calculate polyline risk exposure against hazard polygons. */
export function calculatePolylineRisk(
  start: Coordinates,
  end: Coordinates,
  hazardPolygons: Polygon[]
): number {
  let maxRisk = 0.1; // baseline risk
  const midPoint: Coordinates = {
    lat: (start.lat + end.lat) / 2,
    lng: (start.lng + end.lng) / 2,
  };

  for (const poly of hazardPolygons) {
    if (
      isPointInPolygon(start, poly) ||
      isPointInPolygon(end, poly) ||
      isPointInPolygon(midPoint, poly)
    ) {
      maxRisk = Math.max(maxRisk, poly.riskLevel);
    }
  }
  return maxRisk;
}
