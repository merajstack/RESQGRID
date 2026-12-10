/** Routing service providers (Google Directions + Simulated) with hazard scoring and caching. */

import { Coordinates, Polygon } from '../types';
import { calculatePolylineRisk, calculateDistanceKm } from '../geo';

export interface RouteResult {
  routeId: string;
  name: string;
  waypoints: Coordinates[];
  riskScore: number;
  addedMinutes: number;
  rejected: string[];
}

export interface RoutingProvider {
  computeBestRoute(
    origin: Coordinates,
    destination: Coordinates,
    hazardPolygons: Polygon[],
    hazardVersion: number
  ): Promise<RouteResult>;
}

// In-memory cache by origin/destination/hazardVersion
const routeCache = new Map<string, RouteResult>();

function getCacheKey(origin: Coordinates, destination: Coordinates, hazardVersion: number): string {
  return `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${destination.lat.toFixed(4)},${destination.lng.toFixed(4)}@v${hazardVersion}`;
}

export class SimulatedProvider implements RoutingProvider {
  async computeBestRoute(
    origin: Coordinates,
    destination: Coordinates,
    hazardPolygons: Polygon[],
    hazardVersion: number
  ): Promise<RouteResult> {
    const cacheKey = getCacheKey(origin, destination, hazardVersion);
    if (routeCache.has(cacheKey)) {
      return routeCache.get(cacheKey)!;
    }

    const distKm = calculateDistanceKm(origin, destination);
    const baseMinutes = Math.round(distKm * 2.5);

    // Generate simulated alternate routes
    const alternates: RouteResult[] = [
      {
        routeId: 'route-direct',
        name: 'Direct Godavari Expressway Route',
        waypoints: [origin, destination],
        riskScore: calculatePolylineRisk(origin, destination, hazardPolygons),
        addedMinutes: 0,
        rejected: [],
      },
      {
        routeId: 'route-bypass-north',
        name: 'Northern Hill Bypass Route',
        waypoints: [
          origin,
          { lat: origin.lat + 0.05, lng: (origin.lng + destination.lng) / 2 },
          destination,
        ],
        riskScore: Math.max(0.05, calculatePolylineRisk(origin, destination, hazardPolygons) - 0.3),
        addedMinutes: 12,
        rejected: ['Direct route too close to overflow zone'],
      },
      {
        routeId: 'route-bypass-south',
        name: 'Southern Ridge Link',
        waypoints: [
          origin,
          { lat: origin.lat - 0.04, lng: (origin.lng + destination.lng) / 2 },
          destination,
        ],
        riskScore: Math.max(0.1, calculatePolylineRisk(origin, destination, hazardPolygons) - 0.2),
        addedMinutes: 18,
        rejected: ['Longer distance via southern bridge'],
      },
    ];

    // Choose lowest-risk route
    alternates.sort((a, b) => a.riskScore - b.riskScore || a.addedMinutes - b.addedMinutes);
    const best = alternates[0];

    const rejectedList = alternates.slice(1).map((alt) => `${alt.name} (Risk: ${alt.riskScore.toFixed(2)}, +${alt.addedMinutes}m)`);
    const finalResult: RouteResult = {
      ...best,
      rejected: rejectedList,
    };

    routeCache.set(cacheKey, finalResult);
    return finalResult;
  }
}

export class GoogleDirectionsProvider implements RoutingProvider {
  private fallbackProvider = new SimulatedProvider();

  async computeBestRoute(
    origin: Coordinates,
    destination: Coordinates,
    hazardPolygons: Polygon[],
    hazardVersion: number
  ): Promise<RouteResult> {
    const cacheKey = getCacheKey(origin, destination, hazardVersion);
    if (routeCache.has(cacheKey)) {
      return routeCache.get(cacheKey)!;
    }

    if (typeof window === 'undefined' || !(window as any).google?.maps?.DirectionsService) {
      return this.fallbackProvider.computeBestRoute(origin, destination, hazardPolygons, hazardVersion);
    }

    try {
      const directionsService = new (window as any).google.maps.DirectionsService();
      const response = await new Promise((resolve, reject) => {
        directionsService.route(
          {
            origin: new (window as any).google.maps.LatLng(origin.lat, origin.lng),
            destination: new (window as any).google.maps.LatLng(destination.lat, destination.lng),
            travelMode: 'DRIVING',
            provideRouteAlternatives: true,
          },
          (result: any, status: string) => {
            if (status === 'OK') resolve(result);
            else reject(new Error(`Directions request failed: ${status}`));
          }
        );
      });

      // Score routes against hazard polygons
      const routes = (response as any).routes || [];
      if (routes.length === 0) {
        return this.fallbackProvider.computeBestRoute(origin, destination, hazardPolygons, hazardVersion);
      }

      const scoredRoutes: RouteResult[] = routes.map((rt: any, idx: number) => {
        const leg = rt.legs?.[0];
        const durationSec = leg?.duration?.value || 1800;
        const addedMinutes = Math.round(durationSec / 60);
        const risk = calculatePolylineRisk(origin, destination, hazardPolygons);

        return {
          routeId: `google-route-${idx}`,
          name: rt.summary || `Google Maps Route ${idx + 1}`,
          waypoints: [origin, destination],
          riskScore: risk + (idx * 0.05),
          addedMinutes,
          rejected: [],
        };
      });

      scoredRoutes.sort((a, b) => a.riskScore - b.riskScore);
      const best = scoredRoutes[0];
      const rejectedList = scoredRoutes.slice(1).map((r) => `${r.name} (Risk: ${r.riskScore.toFixed(2)})`);

      const result: RouteResult = {
        ...best,
        rejected: rejectedList,
      };

      routeCache.set(cacheKey, result);
      return result;
    } catch (err) {
      console.warn('Google Directions API call failed or unavailable, falling back to SimulatedProvider:', err);
      return this.fallbackProvider.computeBestRoute(origin, destination, hazardPolygons, hazardVersion);
    }
  }
}
